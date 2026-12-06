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

  // ../tmp/pf-build-phaser-shim-DrwwOW/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DrwwOW/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/constants.ts
  var GAME_WIDTH = 450;
  var GAME_HEIGHT = 800;
  var STREET_CURB_Y = 458;
  var LANE_MIN_Y = 482;
  var LANE_MAX_Y = 746;
  var BLOCK_WIDTH = 1350;
  var TOTAL_BLOCKS = 3;
  var WORLD_WIDTH = BLOCK_WIDTH * TOTAL_BLOCKS + 200;
  var PLAYER_MAX_HP = 120;
  var PLAYER_SPEED_X = 215;
  var PLAYER_SPEED_Y = 148;
  var JUMP_VELOCITY = 470;
  var GRAVITY = 1280;
  var CLOSE_RANGE = 54;
  var MID_RANGE = 112;
  var FAR_RANGE = 205;
  var LANE_HIT_TOLERANCE = 48;
  var FLURRY_TAP_WINDOW = 0.36;
  var CHARGE_HOLD_THRESHOLD = 0.42;
  var HEAD_FRAME_MAP = {
    beanie: { frame: 0, label: "BEANIE PUNK" },
    mohawk: { frame: 1, label: "MOHAWK BRAWLER" },
    shades: { frame: 2, label: "SHADES THUG" },
    bruiser: { frame: 4, label: "SCOWLING BRUISER" },
    cyber: { frame: 5, label: "CYBER VISOR" }
  };
  var HERO_HEAD_FRAME = 6;
  var ENEMY_FACE_ORDER = [
    "mixed",
    "beanie",
    "mohawk",
    "shades",
    "bruiser",
    "cyber"
  ];
  var ENEMY_FACE_LABELS = {
    mixed: "ALL 5 FACES",
    beanie: "BEANIE PUNK",
    mohawk: "MOHAWK BRAWLER",
    shades: "SHADES THUG",
    bruiser: "SCOWLING BRUISER",
    cyber: "CYBER VISOR"
  };
  var BLOCK_NAMES = [
    "BLOCK 1: NEON ALLEY",
    "BLOCK 2: IRONWORKS ROW",
    "BLOCK 3: OVERLORD PLAZA"
  ];
  var HERO_SCALE = 0.5;
  var PUNK_SCALE = 0.5;
  var BRUISER_SCALE = 0.56;
  var AMBUSHER_SCALE = 0.49;
  var BOSS_SCALE = 0.54;
  var STORAGE_KEY = "one_stroke_strike_save_v1";

  // src/scenes/BootScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AudioManager = class {
    static bgm = null;
    static muted = false;
    static unlocked = false;
    static isMuted() {
      return this.muted;
    }
    static setMuted(muted, scene) {
      this.muted = muted;
      if (scene?.sound) {
        scene.sound.mute = muted;
      }
      if (this.bgm) {
        const webSound = this.bgm;
        if (muted && this.bgm.isPlaying) {
          this.bgm.pause();
        } else if (!muted && this.unlocked && this.bgm.isPaused) {
          this.bgm.resume();
        }
        if ("setVolume" in webSound && typeof webSound.setVolume === "function") {
          webSound.setVolume(muted ? 0 : 0.36);
        }
      }
    }
    static unlockAndPlayBgm(scene) {
      this.unlocked = true;
      scene.sound.mute = this.muted;
      const webCtx = scene.sound.context;
      if (webCtx && webCtx.state === "suspended") {
        webCtx.resume().catch(() => {
        });
      }
      if (!scene.cache.audio.exists("bgm_street")) return;
      if (!this.bgm || this.bgm.manager !== scene.sound) {
        try {
          this.bgm?.destroy();
        } catch {
        }
        this.bgm = scene.sound.add("bgm_street", {
          loop: true,
          volume: 0.36
        });
      }
      if (!this.muted && !this.bgm.isPlaying) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else {
          this.bgm.play();
        }
      }
    }
    static playSfx(scene, key, opts) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, {
          volume: opts?.volume ?? 0.65,
          detune: opts?.detune ?? import_phaser.default.Math.Between(-90, 90),
          rate: opts?.rate ?? 1
        });
      } catch {
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    maxCombo: 0,
    lifetimeKOs: 0,
    headMode: "normal",
    enemyFaceMode: "mixed",
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    const validHead = obj.headMode === "big" ? "big" : "normal";
    const validFaces = ["mixed", "beanie", "mohawk", "shades", "bruiser", "cyber"];
    const enemyFaceMode = validFaces.includes(obj.enemyFaceMode) ? obj.enemyFaceMode : "mixed";
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0,
      maxCombo: Number.isFinite(obj.maxCombo) ? Math.max(0, Math.floor(obj.maxCombo)) : 0,
      lifetimeKOs: Number.isFinite(obj.lifetimeKOs) ? Math.max(0, Math.floor(obj.lifetimeKOs)) : 0,
      headMode: validHead,
      enemyFaceMode,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        const raw = await Promise.race([pfStorage.get(STORAGE_KEY, null), timeout]);
        if (raw !== null) {
          return sanitizeSave(raw);
        }
      } catch {
      }
    }
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (text) {
        return sanitizeSave(JSON.parse(text));
      }
    } catch {
    }
    const mem = memoryStore.get(STORAGE_KEY);
    return mem ? sanitizeSave(mem) : { ...DEFAULT_SAVE };
  }
  async function persistSaveData(save) {
    const clean = sanitizeSave(save);
    memoryStore.set(STORAGE_KEY, clean);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
    }
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      try {
        await pfStorage.set(STORAGE_KEY, clean);
      } catch {
      }
    }
  }
  function registerAutoSave(getSave) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(
        () => ({
          [STORAGE_KEY]: sanitizeSave(getSave())
        }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function setTouchGamepadGameplay(active) {
    if (!window.pillowfort?.gamepad?.setControls) return;
    if (!active) {
      window.pillowfort.gamepad.setControls(null);
      return;
    }
    window.pillowfort.gamepad.setControls({
      dpad: "arrows",
      a: { label: "JUMP", key: "Space" },
      b: { label: "STRIKE", key: "J" }
    });
  }

  // src/scenes/BootScene.ts
  var globalSaveData = {
    schemaVersion: 1,
    bestScore: 0,
    maxCombo: 0,
    lifetimeKOs: 0,
    headMode: "normal",
    enemyFaceMode: "mixed",
    muted: false
  };
  function setGlobalSaveData(next) {
    globalSaveData = next;
  }
  var BootScene = class extends import_phaser2.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const barBg = this.add.rectangle(width / 2, height / 2, 260, 18, 1119787).setStrokeStyle(2, 58879);
      const barFill = this.add.rectangle(width / 2 - 126, height / 2, 0, 12, 16758531).setOrigin(0, 0.5);
      const loadTxt = this.add.text(width / 2, height / 2 - 26, "LOADING STREET...", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#00e5ff"
      }).setOrigin(0.5);
      this.load.on("progress", (v) => {
        barFill.width = 252 * v;
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
        loadTxt.destroy();
      });
      this.load.image("bg_skyline", "assets/backgrounds/skyline_far.png");
      this.load.image("bg_buildings", "assets/backgrounds/buildings_mid.png");
      this.load.image("bg_street", "assets/backgrounds/street_floor.png");
      this.load.image("hero_base", "assets/sprites/hero_base.png");
      this.load.image("hero_jump", "assets/sprites/hero_jump.png");
      this.load.image("enemy_punk_base", "assets/sprites/enemy_punk_base.png");
      this.load.image("enemy_bruiser_base", "assets/sprites/enemy_bruiser_base.png");
      this.load.image("enemy_ambusher_base", "assets/sprites/enemy_ambusher_base.png");
      this.load.image("boss_overlord_base", "assets/sprites/boss_overlord_base.png");
      this.load.spritesheet("oil_barrel", "assets/sprites/oil_barrel_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("steam_vent", "assets/sprites/steam_vent_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("jacket_upgrade", "assets/sprites/jacket_upgrade_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("heads_sheet", "assets/sprites/heads_sheet_4x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("hero_walk", "assets/sprites/hero_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("hero_attack", "assets/sprites/hero_attack_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("punk_walk", "assets/sprites/enemy_punk_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("punk_attack", "assets/sprites/enemy_punk_attack_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("bruiser_walk", "assets/sprites/enemy_bruiser_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("bruiser_attack", "assets/sprites/enemy_bruiser_attack_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("ambusher_walk", "assets/sprites/enemy_ambusher_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("ambusher_attack", "assets/sprites/enemy_ambusher_attack_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_walk", "assets/sprites/boss_overlord_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_attack", "assets/sprites/boss_overlord_attack_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_street", "assets/audio/bgm_street.mp3");
      const sfxKeys = [
        "sfx_punch",
        "sfx_heavy",
        "sfx_flurry",
        "sfx_counter_ko",
        "sfx_telegraph",
        "sfx_explosion",
        "sfx_steam",
        "sfx_pickup",
        "sfx_boss_roar",
        "sfx_hurt",
        "sfx_jump",
        "sfx_click",
        "sfx_spin"
      ];
      for (const k of sfxKeys) {
        this.load.audio(k, `assets/audio/${k}.wav`);
      }
    }
    async create() {
      this.createAnimations();
      const fontWait = (document.fonts?.ready ?? Promise.resolve()).catch(() => {
      });
      const saveWait = loadSaveData();
      const [, loaded] = await Promise.all([
        Promise.race([fontWait, new Promise((r) => setTimeout(r, 400))]),
        saveWait
      ]);
      globalSaveData = loaded;
      AudioManager.setMuted(loaded.muted, this);
      this.scene.start("TitleScene");
    }
    createAnimations() {
      const ensure = (cfg) => {
        if (cfg.key && !this.anims.exists(cfg.key)) {
          this.anims.create(cfg);
        }
      };
      ensure({
        key: "hero_walk_loop",
        frames: this.anims.generateFrameNumbers("hero_walk", { start: 0, end: 11 }),
        frameRate: 12,
        repeat: -1
      });
      ensure({
        key: "hero_strike_lunge",
        frames: this.anims.generateFrameNumbers("hero_attack", { frames: [0, 1, 3, 4, 6] }),
        frameRate: 16,
        repeat: 0
      });
      ensure({
        key: "hero_strike_hook",
        frames: this.anims.generateFrameNumbers("hero_attack", { frames: [8, 9, 11, 13, 14] }),
        frameRate: 16,
        repeat: 0
      });
      ensure({
        key: "hero_strike_uppercut",
        frames: this.anims.generateFrameNumbers("hero_attack", { frames: [14, 15, 16, 18, 22] }),
        frameRate: 15,
        repeat: 0
      });
      ensure({
        key: "hero_strike_flurry",
        frames: this.anims.generateFrameNumbers("hero_attack", { frames: [1, 9, 3, 11, 16] }),
        frameRate: 18,
        repeat: -1
      });
      ensure({
        key: "punk_walk_loop",
        frames: this.anims.generateFrameNumbers("punk_walk", { start: 0, end: 11 }),
        frameRate: 11,
        repeat: -1
      });
      ensure({
        key: "punk_windup",
        frames: this.anims.generateFrameNumbers("punk_attack", { frames: [4, 5, 6, 7] }),
        frameRate: 8,
        repeat: 0
      });
      ensure({
        key: "punk_lunge",
        frames: this.anims.generateFrameNumbers("punk_attack", { frames: [9, 10, 11, 19, 20] }),
        frameRate: 14,
        repeat: 0
      });
      ensure({
        key: "bruiser_walk_loop",
        frames: this.anims.generateFrameNumbers("bruiser_walk", { start: 0, end: 11 }),
        frameRate: 9,
        repeat: -1
      });
      ensure({
        key: "bruiser_windup",
        frames: this.anims.generateFrameNumbers("bruiser_attack", { frames: [5, 6, 8, 11] }),
        frameRate: 7,
        repeat: 0
      });
      ensure({
        key: "bruiser_lunge",
        frames: this.anims.generateFrameNumbers("bruiser_attack", { frames: [14, 15, 22, 24] }),
        frameRate: 13,
        repeat: 0
      });
      ensure({
        key: "ambusher_walk_loop",
        frames: this.anims.generateFrameNumbers("ambusher_walk", { start: 0, end: 11 }),
        frameRate: 13,
        repeat: -1
      });
      ensure({
        key: "ambusher_windup",
        frames: this.anims.generateFrameNumbers("ambusher_attack", { frames: [3, 4, 5, 6] }),
        frameRate: 9,
        repeat: 0
      });
      ensure({
        key: "ambusher_lunge",
        frames: this.anims.generateFrameNumbers("ambusher_attack", { frames: [8, 9, 17, 19] }),
        frameRate: 15,
        repeat: 0
      });
      ensure({
        key: "boss_walk_loop",
        frames: this.anims.generateFrameNumbers("boss_walk", { start: 0, end: 11 }),
        frameRate: 8,
        repeat: -1
      });
      ensure({
        key: "boss_windup",
        frames: this.anims.generateFrameNumbers("boss_attack", { frames: [6, 8, 9, 11] }),
        frameRate: 7,
        repeat: 0
      });
      ensure({
        key: "boss_lunge",
        frames: this.anims.generateFrameNumbers("boss_attack", { frames: [13, 14, 16, 22, 24] }),
        frameRate: 13,
        repeat: 0
      });
    }
  };

  // src/scenes/StreetScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var WAVES = [
    {
      block: 1,
      arenaX: 0,
      triggerX: 120,
      spawns: [
        { archetype: "punk", side: "right", laneOffset: -40 },
        { archetype: "punk", side: "right", laneOffset: 45 },
        { archetype: "ambusher", side: "right", laneOffset: 5 },
        { archetype: "punk", side: "left", laneOffset: -20 }
      ]
    },
    {
      block: 1,
      arenaX: 680,
      triggerX: 840,
      spawns: [
        { archetype: "punk", side: "right", laneOffset: -50 },
        { archetype: "punk", side: "right", laneOffset: 50 },
        { archetype: "ambusher", side: "left", laneOffset: -15 },
        { archetype: "bruiser", side: "right", laneOffset: 10 },
        { archetype: "ambusher", side: "right", laneOffset: -60 }
      ],
      dropPickup: "power_jacket"
    },
    {
      block: 2,
      arenaX: 1350,
      triggerX: 1520,
      spawns: [
        { archetype: "punk", side: "right", laneOffset: -45 },
        { archetype: "bruiser", side: "right", laneOffset: 30 },
        { archetype: "ambusher", side: "left", laneOffset: 35 },
        { archetype: "punk", side: "right", laneOffset: 0 },
        { archetype: "ambusher", side: "right", laneOffset: -55 },
        { archetype: "bruiser", side: "left", laneOffset: -25 }
      ]
    },
    {
      block: 2,
      arenaX: 2020,
      triggerX: 2190,
      spawns: [
        { archetype: "bruiser", side: "right", laneOffset: -35 },
        { archetype: "bruiser", side: "right", laneOffset: 45 },
        { archetype: "ambusher", side: "left", laneOffset: -40 },
        { archetype: "ambusher", side: "right", laneOffset: 10 },
        { archetype: "punk", side: "left", laneOffset: 40 },
        { archetype: "punk", side: "right", laneOffset: -70 }
      ],
      dropPickup: "flurry_gauntlet"
    },
    {
      block: 3,
      arenaX: 2700,
      triggerX: 2870,
      spawns: [
        { archetype: "punk", side: "right", laneOffset: -45 },
        { archetype: "bruiser", side: "right", laneOffset: 25 },
        { archetype: "ambusher", side: "right", laneOffset: -10 },
        { archetype: "ambusher", side: "left", laneOffset: 40 },
        { archetype: "bruiser", side: "left", laneOffset: -30 },
        { archetype: "punk", side: "right", laneOffset: 65 },
        { archetype: "ambusher", side: "right", laneOffset: -65 }
      ],
      dropPickup: "power_jacket"
    },
    {
      block: 3,
      arenaX: 3420,
      triggerX: 3590,
      spawns: [
        { archetype: "boss", side: "right", laneOffset: 0 },
        { archetype: "punk", side: "left", laneOffset: -45 },
        { archetype: "ambusher", side: "right", laneOffset: 55 },
        { archetype: "bruiser", side: "left", laneOffset: 45 }
      ]
    }
  ];
  var StreetScene = class extends import_phaser3.default.Scene {
    // Parallax backgrounds (screen-fixed tileSprites)
    skyline;
    buildings;
    street;
    lampGlows = [];
    // Screen & lifecycle
    screenState = "playing";
    hitStopTimer = 0;
    camX = 0;
    camMinX = 0;
    camMaxX = WORLD_WIDTH - GAME_WIDTH;
    nextEntityId = 1;
    unsubAutoSave = () => {
    };
    simAccum = 0;
    // Player state
    player = {
      x: 110,
      y: 620,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1,
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      state: "idle",
      stateTimer: 0,
      attackDuration: 0.25,
      hitWindowActive: false,
      alreadyHitIds: /* @__PURE__ */ new Set(),
      currentStrike: "lunge",
      invulnTimer: 0,
      flashTimer: 0,
      powerLevel: 0,
      flurryLevel: 0
    };
    playerSprite;
    playerShadow;
    playerHeadOverlay;
    chargeRing;
    chargeReadyText;
    // Tap/Hold strike tracking
    strikeHeld = false;
    strikeHoldTime = 0;
    chargeReleased = false;
    lastTapTime = -10;
    tapChain = 0;
    prevGamepadJump = false;
    prevGamepadStrike = false;
    prevGamepadPause = false;
    // Run stats & wave progression
    score = 0;
    combo = 0;
    comboTimer = 0;
    maxCombo = 0;
    runKOs = 0;
    savedRunKOs = 0;
    runCounterKOs = 0;
    currentWaveIdx = 0;
    waveTriggered = false;
    waveCleared = false;
    currentBlock = 1;
    bossSpawned = false;
    bossEntity = null;
    faceRoundRobin = 0;
    // Active world entities
    enemies = [];
    barrels = [];
    vents = [];
    pickups = [];
    // Input keys
    keys;
    // HUD
    hudContainer;
    hpFill;
    hpText;
    scoreText;
    blockWaveText;
    upgradeText;
    comboText;
    comboSubText;
    goArrowText;
    bannerText;
    bossHudGroup;
    bossHpFill;
    muteIconText;
    // Overlays (Pause / Victory / GameOver)
    modalContainer;
    pauseHeadBtnLabel;
    pauseFaceBtnLabel;
    pauseMuteBtnLabel;
    constructor() {
      super("StreetScene");
    }
    create() {
      this.resetRunState();
      this.createParallaxBackdrop();
      this.createPlayer();
      this.spawnStreetProps();
      this.createHud();
      this.bindInputs();
      setTouchGamepadGameplay(true);
      this.unsubAutoSave = registerAutoSave(() => this.buildSaveSnapshot());
      this.events.once("shutdown", () => {
        this.unsubAutoSave();
        setTouchGamepadGameplay(false);
      });
      this.showBanner(BLOCK_NAMES[0], "#00e5ff");
      this.syncWindowGame();
    }
    resetRunState() {
      this.screenState = "playing";
      this.hitStopTimer = 0;
      this.camX = 0;
      this.camMinX = 0;
      this.camMaxX = WORLD_WIDTH - GAME_WIDTH;
      this.nextEntityId = 1;
      this.simAccum = 0;
      this.player = {
        x: 110,
        y: 620,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        facing: 1,
        hp: PLAYER_MAX_HP,
        maxHp: PLAYER_MAX_HP,
        state: "idle",
        stateTimer: 0,
        attackDuration: 0.25,
        hitWindowActive: false,
        alreadyHitIds: /* @__PURE__ */ new Set(),
        currentStrike: "lunge",
        invulnTimer: 0,
        flashTimer: 0,
        powerLevel: 0,
        flurryLevel: 0
      };
      this.strikeHeld = false;
      this.strikeHoldTime = 0;
      this.chargeReleased = false;
      this.lastTapTime = -10;
      this.tapChain = 0;
      this.prevGamepadJump = false;
      this.prevGamepadStrike = false;
      this.prevGamepadPause = false;
      this.score = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;
      this.runKOs = 0;
      this.savedRunKOs = 0;
      this.runCounterKOs = 0;
      this.currentWaveIdx = 0;
      this.waveTriggered = false;
      this.waveCleared = false;
      this.currentBlock = 1;
      this.bossSpawned = false;
      this.bossEntity = null;
      this.faceRoundRobin = 0;
      this.enemies = [];
      this.barrels = [];
      this.vents = [];
      this.pickups = [];
      this.lampGlows = [];
    }
    createParallaxBackdrop() {
      this.skyline = this.add.tileSprite(0, 0, GAME_WIDTH, 470, "bg_skyline").setOrigin(0, 0).setTileScale(0.45, 0.45).setScrollFactor(0).setDepth(1);
      this.buildings = this.add.tileSprite(0, STREET_CURB_Y + 8, GAME_WIDTH, 430, "bg_buildings").setOrigin(0, 1).setTileScale(0.42, 0.42).setScrollFactor(0).setDepth(2);
      this.street = this.add.tileSprite(0, STREET_CURB_Y - 2, GAME_WIDTH, GAME_HEIGHT - STREET_CURB_Y + 2, "bg_street").setOrigin(0, 0).setTileScale(0.34, 0.34).setScrollFactor(0).setDepth(3);
      for (let wx = 140; wx < WORLD_WIDTH; wx += 310) {
        const glow = this.add.ellipse(wx, 512, 130, 42, 16755251, 0.14).setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(5);
        this.lampGlows.push(glow);
      }
      for (let b = 0; b < TOTAL_BLOCKS; b++) {
        const signX = b * BLOCK_WIDTH + 90;
        const signColor = b === 0 ? "#00e5ff" : b === 1 ? "#ffb703" : "#ff3b5c";
        this.add.text(signX, 426, `BLK ${b + 1}`, {
          fontFamily: "PressStart2P, monospace",
          fontSize: "10px",
          color: signColor,
          backgroundColor: "#0a0c18",
          padding: { x: 6, y: 4 }
        }).setOrigin(0.5).setDepth(10);
      }
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    }
    createPlayer() {
      this.playerShadow = this.add.ellipse(this.player.x, this.player.y, 48, 15, 0, 0.55).setDepth(this.player.y - 1);
      this.playerSprite = this.add.sprite(this.player.x, this.player.y, "hero_base").setOrigin(0.5, 1).setScale(HERO_SCALE).setDepth(this.player.y);
      this.playerHeadOverlay = this.add.sprite(this.player.x, this.player.y - 96, "heads_sheet", HERO_HEAD_FRAME).setOrigin(0.5, 0.88).setDepth(this.player.y + 1);
      this.syncPlayerHeadAppearance();
      this.chargeRing = this.add.graphics().setDepth(this.player.y + 2);
      this.chargeReadyText = this.add.text(this.player.x, this.player.y - 140, "2X READY!", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "10px",
        color: "#ffb703",
        stroke: "#090a14",
        strokeThickness: 4
      }).setOrigin(0.5).setVisible(false).setDepth(9e3);
    }
    syncPlayerHeadAppearance() {
      const isBig = globalSaveData.headMode === "big";
      this.playerHeadOverlay.setVisible(isBig);
      this.playerHeadOverlay.setScale(isBig ? 0.21 : 0.12);
    }
    spawnStreetProps() {
      const barrelPositions = [
        { x: 340, y: 550 },
        { x: 960, y: 675 },
        { x: 1580, y: 540 },
        { x: 1730, y: 690 },
        { x: 2290, y: 590 },
        { x: 2940, y: 545 },
        { x: 3060, y: 700 },
        { x: 3610, y: 535 },
        { x: 3780, y: 705 }
      ];
      for (const bp of barrelPositions) {
        const shadow = this.add.ellipse(bp.x, bp.y, 44, 14, 0, 0.5).setDepth(bp.y - 1);
        const sprite = this.add.sprite(bp.x, bp.y, "oil_barrel", 0).setOrigin(0.5, 1).setScale(0.24).setDepth(bp.y);
        this.barrels.push({
          id: this.nextEntityId++,
          x: bp.x,
          y: bp.y,
          exploded: false,
          fuseTimer: 0,
          sprite,
          shadow
        });
      }
      const ventPositions = [
        { x: 245, y: 505 },
        { x: 1030, y: 500 },
        { x: 1640, y: 505 },
        { x: 2350, y: 500 },
        { x: 2980, y: 505 },
        { x: 3680, y: 500 }
      ];
      for (let i = 0; i < ventPositions.length; i++) {
        const vp = ventPositions[i];
        const sprite = this.add.sprite(vp.x, vp.y, "steam_vent", 0).setOrigin(0.5, 0.5).setScale(0.25).setDepth(vp.y - 4);
        const steamRect = this.add.graphics().setDepth(vp.y + 3);
        this.vents.push({
          id: this.nextEntityId++,
          x: vp.x,
          y: vp.y,
          phase: "idle",
          timer: 1.5 + i % 3 * 1.1,
          hitCooldown: 0,
          sprite,
          steamRect
        });
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(9500);
      const hudBg = this.add.graphics();
      hudBg.fillStyle(592662, 0.88);
      hudBg.lineStyle(2, 2765654, 0.95);
      hudBg.fillRoundedRect(10, 10, GAME_WIDTH - 20, 82, 6);
      hudBg.strokeRoundedRect(10, 10, GAME_WIDTH - 20, 82, 6);
      const heroLbl = this.add.text(22, 17, "CYBER BRAWLER", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffb703"
      });
      const hpBarBg = this.add.rectangle(22, 37, 178, 17, 1974840).setOrigin(0, 0);
      hpBarBg.setStrokeStyle(2, 58879, 0.85);
      this.hpFill = this.add.rectangle(24, 39, 174, 13, 58879).setOrigin(0, 0);
      this.hpText = this.add.text(111, 45, `${PLAYER_MAX_HP}/${PLAYER_MAX_HP}`, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#090a14",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.upgradeText = this.add.text(22, 61, "PWR LV.0 \u2022 FLR LV.0", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#8ecae6"
      });
      this.scoreText = this.add.text(358, 18, "SCORE 000000", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "11px",
        color: "#ffffff"
      }).setOrigin(1, 0);
      this.blockWaveText = this.add.text(358, 42, "BLK 1/3 \u2022 WV 1/6", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd166"
      }).setOrigin(1, 0);
      const pauseBg = this.add.rectangle(418, 30, 32, 28, 1647170).setStrokeStyle(2, 58879).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const pauseTxt = this.add.text(418, 30, "II", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "10px",
        color: "#ffffff"
      }).setOrigin(0.5);
      pauseBg.on("pointerdown", (_p, _lx, _ly, event) => {
        event.stopPropagation();
        AudioManager.playSfx(this, "sfx_click");
        this.togglePause();
      });
      const muteBg = this.add.rectangle(418, 65, 32, 26, 1647170).setStrokeStyle(2, 16758531).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.muteIconText = this.add.text(418, 65, globalSaveData.muted ? "X" : "\u266A", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: globalSaveData.muted ? "#ff6b6b" : "#ffb703"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", (_p, _lx, _ly, event) => {
        event.stopPropagation();
        this.toggleMute();
      });
      this.comboText = this.add.text(20, 98, "", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "18px",
        color: "#ffb703",
        stroke: "#090a14",
        strokeThickness: 6
      }).setVisible(false);
      this.comboSubText = this.add.text(20, 122, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#00e5ff",
        stroke: "#090a14",
        strokeThickness: 4
      }).setVisible(false);
      this.bossHudGroup = this.add.container(GAME_WIDTH / 2, 114).setVisible(false);
      const bossBgPlate = this.add.rectangle(0, 0, 290, 32, 1444114, 0.9).setStrokeStyle(2, 16726876);
      const bossName = this.add.text(0, -8, "ARMORED OVERLORD", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "9px",
        color: "#ff3b5c"
      }).setOrigin(0.5);
      const bossBarBack = this.add.rectangle(-125, 6, 250, 10, 2821656).setOrigin(0, 0.5);
      this.bossHpFill = this.add.rectangle(-125, 6, 250, 10, 16726876).setOrigin(0, 0.5);
      this.bossHudGroup.add([bossBgPlate, bossName, bossBarBack, this.bossHpFill]);
      this.goArrowText = this.add.text(GAME_WIDTH - 24, 240, "GO >>>", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "15px",
        color: "#ffb703",
        stroke: "#090a14",
        strokeThickness: 6
      }).setOrigin(1, 0.5).setVisible(false);
      this.bannerText = this.add.text(GAME_WIDTH / 2, 220, "", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "14px",
        color: "#00e5ff",
        stroke: "#090a14",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setVisible(false);
      this.hudContainer.add([
        hudBg,
        heroLbl,
        hpBarBg,
        this.hpFill,
        this.hpText,
        this.upgradeText,
        this.scoreText,
        this.blockWaveText,
        pauseBg,
        pauseTxt,
        muteBg,
        this.muteIconText,
        this.comboText,
        this.comboSubText,
        this.bossHudGroup,
        this.goArrowText,
        this.bannerText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.modalContainer = this.add.container(0, 0).setDepth(1e4).setVisible(false);
      this.modalContainer.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      this.keys = {
        W: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
        UP: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.UP),
        DOWN: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.DOWN),
        LEFT: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.LEFT),
        RIGHT: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.RIGHT),
        SPACE: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
        J: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.J),
        Z: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Z),
        ESC: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ESC),
        P: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.P)
      };
      this.keys.SPACE.on("down", () => {
        AudioManager.unlockAndPlayBgm(this);
        if (this.screenState === "playing") this.tryJump();
      });
      const onStrikeDown = () => {
        AudioManager.unlockAndPlayBgm(this);
        if (this.screenState !== "playing") return;
        this.handleStrikePress();
      };
      const onStrikeUp = () => {
        if (this.screenState !== "playing") {
          this.strikeHeld = false;
          this.strikeHoldTime = 0;
          return;
        }
        this.handleStrikeRelease();
      };
      this.keys.J.on("down", onStrikeDown);
      this.keys.J.on("up", onStrikeUp);
      this.keys.Z.on("down", onStrikeDown);
      this.keys.Z.on("up", onStrikeUp);
      this.input.on("pointerdown", (pointer) => {
        AudioManager.unlockAndPlayBgm(this);
        if (this.screenState !== "playing") return;
        if (pointer.x > 380 && pointer.y < 92) return;
        this.handleStrikePress();
      });
      this.input.on("pointerup", () => {
        if (this.screenState === "playing") {
          this.handleStrikeRelease();
        } else {
          this.strikeHeld = false;
          this.strikeHoldTime = 0;
        }
      });
      this.keys.ESC.on("down", () => {
        if (this.screenState === "playing" || this.screenState === "paused") {
          this.togglePause();
        }
      });
      this.keys.P.on("down", () => {
        if (this.screenState === "playing" || this.screenState === "paused") {
          this.togglePause();
        }
      });
    }
    tryJump() {
      if (this.player.z <= 1 && this.player.state !== "grab_spin" && this.player.state !== "hurt") {
        this.player.vz = JUMP_VELOCITY;
        this.player.state = "jump";
        AudioManager.playSfx(this, "sfx_jump", { volume: 0.45 });
        this.spawnDustPuff(this.player.x, this.player.y, 6);
      }
    }
    handleStrikePress() {
      if (this.strikeHeld) return;
      this.strikeHeld = true;
      this.strikeHoldTime = 0;
      this.chargeReleased = false;
      const nowSec = this.time.now / 1e3;
      const tapWindow = FLURRY_TAP_WINDOW + this.player.flurryLevel * 0.08;
      if (nowSec - this.lastTapTime <= tapWindow) {
        this.tapChain++;
      } else {
        this.tapChain = 1;
      }
      this.lastTapTime = nowSec;
      if (this.player.z > 10) {
        this.executeStrike("air_kick");
        return;
      }
      const maxFlurry = 5 + this.player.flurryLevel * 3;
      if (this.tapChain >= 3 && this.tapChain <= maxFlurry) {
        this.executeStrike("flurry");
        return;
      }
      const nearest = this.findNearestEnemyInLane(FAR_RANGE);
      if (nearest) {
        const dist = Math.abs(nearest.x - this.player.x);
        if (nearest.x !== this.player.x) {
          this.player.facing = nearest.x > this.player.x ? 1 : -1;
        }
        if (dist <= CLOSE_RANGE) {
          this.executeStrike("uppercut");
        } else if (dist <= MID_RANGE) {
          this.executeStrike("hook");
        } else {
          this.executeStrike("lunge");
        }
      } else {
        this.executeStrike("lunge");
      }
    }
    handleStrikeRelease() {
      if (!this.strikeHeld) return;
      const heldFor = this.strikeHoldTime;
      this.strikeHeld = false;
      this.strikeHoldTime = 0;
      this.chargeReadyText.setVisible(false);
      this.chargeRing.clear();
      if (heldFor >= CHARGE_HOLD_THRESHOLD && !this.chargeReleased && this.player.state !== "hurt") {
        this.chargeReleased = true;
        const grabTarget = this.findNearestEnemyInLane(68);
        if (grabTarget && grabTarget.archetype !== "boss") {
          this.executeHelicopterGrab(grabTarget);
        } else {
          this.executeStrike("charge");
        }
      }
    }
    executeStrike(kind) {
      if (this.player.state === "hurt" || this.player.state === "grab_spin") return;
      const speedBonus = 1 + this.player.flurryLevel * 0.14;
      this.player.currentStrike = kind;
      this.player.state = "attack";
      this.player.alreadyHitIds.clear();
      this.player.hitWindowActive = true;
      if (kind === "air_kick") {
        this.player.attackDuration = 0.28;
        this.player.stateTimer = 0.28;
        this.player.vx = this.player.facing * 170;
        this.playerSprite.setTexture("hero_jump");
        AudioManager.playSfx(this, "sfx_punch");
      } else if (kind === "flurry") {
        const dur = 0.16 / speedBonus;
        this.player.attackDuration = dur;
        this.player.stateTimer = dur;
        this.player.vx = this.player.facing * 80;
        this.playerSprite.play("hero_strike_flurry", true);
        AudioManager.playSfx(this, "sfx_flurry", { rate: 1.05 + this.tapChain % 4 * 0.06 });
        this.spawnFloatingText(
          this.player.x,
          this.player.y - 124,
          `FLURRY x${this.tapChain}!`,
          "#00e5ff",
          "10px"
        );
      } else if (kind === "uppercut") {
        const dur = 0.3 / speedBonus;
        this.player.attackDuration = dur;
        this.player.stateTimer = dur;
        this.player.vx = this.player.facing * 50;
        this.playerSprite.play("hero_strike_uppercut", true);
        AudioManager.playSfx(this, "sfx_heavy");
      } else if (kind === "hook") {
        const dur = 0.26 / speedBonus;
        this.player.attackDuration = dur;
        this.player.stateTimer = dur;
        this.player.vx = this.player.facing * 120;
        this.playerSprite.play("hero_strike_hook", true);
        AudioManager.playSfx(this, "sfx_punch");
      } else if (kind === "charge") {
        this.player.attackDuration = 0.34;
        this.player.stateTimer = 0.34;
        this.player.vx = this.player.facing * 360;
        this.playerSprite.play("hero_strike_lunge", true);
        AudioManager.playSfx(this, "sfx_heavy", { volume: 0.85, detune: -150 });
        this.spawnFloatingText(this.player.x, this.player.y - 134, "2X CHARGE!", "#ffb703", "12px");
        this.spawnSparks(this.player.x + this.player.facing * 26, this.player.y - 68, 16758531, 12);
      } else {
        const dur = 0.26 / speedBonus;
        this.player.attackDuration = dur;
        this.player.stateTimer = dur;
        this.player.vx = this.player.facing * 270;
        this.playerSprite.play("hero_strike_lunge", true);
        AudioManager.playSfx(this, "sfx_punch");
      }
    }
    executeHelicopterGrab(target) {
      this.player.currentStrike = "grab_spin";
      this.player.state = "grab_spin";
      this.player.stateTimer = 0.44;
      this.player.invulnTimer = 0.5;
      this.player.alreadyHitIds.clear();
      AudioManager.playSfx(this, "sfx_spin", { volume: 0.8 });
      this.spawnFloatingText(this.player.x, this.player.y - 136, "HELICOPTER GRAB 2X!", "#00e5ff", "11px");
      const dmgMult = 1 + this.player.powerLevel * 0.35;
      const grabDmg = Math.round(46 * dmgMult);
      target.x = this.player.x + this.player.facing * 26;
      target.y = this.player.y;
      for (const e of [...this.enemies]) {
        if (e.state === "ko") continue;
        const dx = Math.abs(e.x - this.player.x);
        const dy = Math.abs(e.y - this.player.y);
        if (dx <= 92 && dy <= 55) {
          const dir = e.x >= this.player.x ? 1 : -1;
          this.applyDamageToEnemy(e, grabDmg, dir * 320, 220, "HELICOPTER 2X!");
        }
      }
      this.cameras.main.shake(150, 0.011);
    }
    findNearestEnemyInLane(maxDistX) {
      let best = null;
      let bestDist = Infinity;
      for (const e of this.enemies) {
        if (e.state === "ko") continue;
        const dy = Math.abs(e.y - this.player.y);
        const dx = Math.abs(e.x - this.player.x);
        if (dy <= LANE_HIT_TOLERANCE && dx <= maxDistX && dx < bestDist) {
          bestDist = dx;
          best = e;
        }
      }
      return best;
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      if (this.screenState !== "playing") {
        return;
      }
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.hitStopTimer > 0) {
        this.hitStopTimer -= dt;
        return;
      }
      this.pollHardwareGamepad();
      this.updatePlayer(dt);
      this.updateWaves(dt);
      this.updateEnemies(dt);
      this.updateBarrels(dt);
      this.updateVents(dt);
      this.updatePickups(dt);
      this.updateCameraAndParallax(dt);
      this.updateComboAndHud(dt);
      this.syncWindowGame();
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads?.[0];
      if (!gp) return;
      const jumpDown = Boolean(gp.buttons[0]?.pressed);
      const strikeDown = Boolean(gp.buttons[2]?.pressed || gp.buttons[1]?.pressed);
      const pauseDown = Boolean(gp.buttons[9]?.pressed);
      if (jumpDown && !this.prevGamepadJump) this.tryJump();
      if (strikeDown && !this.prevGamepadStrike) this.handleStrikePress();
      if (!strikeDown && this.prevGamepadStrike) this.handleStrikeRelease();
      if (pauseDown && !this.prevGamepadPause) this.togglePause();
      this.prevGamepadJump = jumpDown;
      this.prevGamepadStrike = strikeDown;
      this.prevGamepadPause = pauseDown;
    }
    getMoveAxes() {
      let mx = 0;
      let my = 0;
      if (this.keys.A.isDown || this.keys.LEFT.isDown) mx -= 1;
      if (this.keys.D.isDown || this.keys.RIGHT.isDown) mx += 1;
      if (this.keys.W.isDown || this.keys.UP.isDown) my -= 1;
      if (this.keys.S.isDown || this.keys.DOWN.isDown) my += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads?.[0];
      if (gp) {
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;
        if (Math.abs(ax) > 0.25) mx = Math.sign(ax);
        if (Math.abs(ay) > 0.25) my = Math.sign(ay);
        if (gp.buttons[14]?.pressed) mx = -1;
        if (gp.buttons[15]?.pressed) mx = 1;
        if (gp.buttons[12]?.pressed) my = -1;
        if (gp.buttons[13]?.pressed) my = 1;
      }
      if (mx !== 0 && my !== 0) {
        mx *= 0.7071;
        my *= 0.7071;
      }
      return { mx, my };
    }
    updatePlayer(dt) {
      const p = this.player;
      if (p.invulnTimer > 0) p.invulnTimer -= dt;
      if (p.flashTimer > 0) {
        p.flashTimer -= dt;
        if (p.flashTimer <= 0) {
          this.playerSprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      }
      if (this.strikeHeld) {
        this.strikeHoldTime += dt;
        if (this.strikeHoldTime >= CHARGE_HOLD_THRESHOLD && p.state !== "hurt") {
          this.drawChargeAura();
        }
      } else {
        this.chargeRing.clear();
        this.chargeReadyText.setVisible(false);
      }
      if (p.z > 0 || p.vz > 0) {
        p.z += p.vz * dt;
        p.vz -= GRAVITY * dt;
        if (p.z <= 0) {
          p.z = 0;
          p.vz = 0;
          if (p.state === "jump") {
            p.state = "idle";
            this.spawnDustPuff(p.x, p.y, 4);
          }
        }
      }
      const { mx, my } = this.getMoveAxes();
      if (p.state === "idle" || p.state === "walk" || p.state === "jump") {
        p.vx = mx * PLAYER_SPEED_X;
        p.vy = my * PLAYER_SPEED_Y;
        if (mx !== 0) p.facing = mx > 0 ? 1 : -1;
        if (p.z <= 0) {
          if (Math.abs(mx) > 0.05 || Math.abs(my) > 0.05) {
            if (p.state !== "walk") {
              p.state = "walk";
              this.playerSprite.play("hero_walk_loop", true);
            }
          } else {
            if (p.state !== "idle") {
              p.state = "idle";
              this.playerSprite.stop();
              this.playerSprite.setTexture("hero_base");
            }
          }
        } else if (p.state === "jump") {
          this.playerSprite.setTexture("hero_jump");
        }
      } else if (p.state === "attack") {
        p.stateTimer -= dt;
        p.vx *= Math.pow(0.06, dt);
        p.vy = my * PLAYER_SPEED_Y * 0.35;
        if (p.hitWindowActive) {
          this.checkPlayerStrikeHits();
        }
        if (p.stateTimer <= 0) {
          p.hitWindowActive = false;
          p.state = p.z > 0 ? "jump" : "idle";
          if (p.state === "idle") {
            this.playerSprite.stop();
            this.playerSprite.setTexture("hero_base");
          }
        }
      } else if (p.state === "grab_spin") {
        p.stateTimer -= dt;
        p.facing = Math.floor(p.stateTimer * 22) % 2 === 0 ? 1 : -1;
        if (p.stateTimer <= 0) {
          p.state = "idle";
          this.playerSprite.stop();
          this.playerSprite.setTexture("hero_base");
        }
      } else if (p.state === "hurt") {
        p.stateTimer -= dt;
        p.vx *= Math.pow(0.05, dt);
        p.vy = 0;
        if (p.stateTimer <= 0) {
          p.state = "idle";
          this.playerSprite.stop();
          this.playerSprite.setTexture("hero_base");
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const minPlayX = this.camMinX + 24;
      const maxPlayX = this.camMaxX + GAME_WIDTH - 24;
      p.x = import_phaser3.default.Math.Clamp(p.x, minPlayX, maxPlayX);
      p.y = import_phaser3.default.Math.Clamp(p.y, LANE_MIN_Y, LANE_MAX_Y);
      const visualY = p.y - p.z;
      this.playerShadow.setPosition(p.x, p.y);
      const shadowScale = Math.max(0.45, 1 - p.z / 260);
      this.playerShadow.setScale(shadowScale, shadowScale);
      this.playerShadow.setDepth(p.y - 1);
      this.playerSprite.setPosition(p.x, visualY).setFlipX(p.facing < 0).setDepth(p.y);
      const walkBob = p.state === "walk" ? Math.sin(this.time.now * 0.018) * 2 : 0;
      const crouchOffset = p.state === "attack" && p.currentStrike === "uppercut" ? -10 : 0;
      this.playerHeadOverlay.setPosition(p.x + p.facing * 2, visualY - 96 + walkBob + crouchOffset).setFlipX(p.facing < 0).setDepth(p.y + 1);
    }
    drawChargeAura() {
      const p = this.player;
      const pulse = 0.65 + 0.35 * Math.sin(this.time.now * 0.025);
      this.chargeRing.clear();
      this.chargeRing.lineStyle(3, 16758531, pulse);
      this.chargeRing.strokeCircle(p.x, p.y - p.z - 60, 42 + pulse * 6);
      this.chargeRing.lineStyle(2, 58879, pulse * 0.8);
      this.chargeRing.strokeCircle(p.x, p.y - p.z - 60, 32);
      this.chargeRing.setDepth(p.y + 2);
      this.chargeReadyText.setPosition(p.x, p.y - p.z - 138).setVisible(true);
    }
    checkPlayerStrikeHits() {
      const p = this.player;
      const dmgMult = 1 + p.powerLevel * 0.35;
      let rangeX = 76;
      let baseDmg = 20;
      let kbX = 160;
      let kbZ = 0;
      let tag = "";
      switch (p.currentStrike) {
        case "lunge":
          rangeX = 88;
          baseDmg = 18;
          kbX = 135;
          tag = "LUNGE";
          break;
        case "hook":
          rangeX = 82;
          baseDmg = 22;
          kbX = 210;
          tag = "HOOK";
          break;
        case "uppercut":
          rangeX = 70;
          baseDmg = 26;
          kbX = 120;
          kbZ = 290;
          tag = "UPPERCUT!";
          break;
        case "flurry":
          rangeX = 78;
          baseDmg = 13;
          kbX = 55;
          break;
        case "charge":
          rangeX = 124;
          baseDmg = 44;
          kbX = 320;
          kbZ = 180;
          tag = "2X CHARGE!";
          break;
        case "air_kick":
          rangeX = 84;
          baseDmg = 24;
          kbX = 220;
          kbZ = 90;
          tag = "AIR KICK!";
          break;
        default:
          break;
      }
      const hitDmg = Math.round(baseDmg * dmgMult);
      for (const e of [...this.enemies]) {
        if (e.state === "ko" || p.alreadyHitIds.has(e.id)) continue;
        const dx = e.x - p.x;
        const dy = Math.abs(e.y - p.y);
        const inFront = p.facing > 0 ? dx >= -24 && dx <= rangeX : dx <= 24 && dx >= -rangeX;
        if (inFront && dy <= LANE_HIT_TOLERANCE) {
          p.alreadyHitIds.add(e.id);
          this.applyDamageToEnemy(e, hitDmg, p.facing * kbX, kbZ, tag);
        }
      }
      for (const b of this.barrels) {
        if (b.exploded || p.alreadyHitIds.has(b.id)) continue;
        const dx = b.x - p.x;
        const dy = Math.abs(b.y - p.y);
        const inFront = p.facing > 0 ? dx >= -20 && dx <= rangeX : dx <= 20 && dx >= -rangeX;
        if (inFront && dy <= LANE_HIT_TOLERANCE) {
          p.alreadyHitIds.add(b.id);
          this.igniteBarrel(b);
        }
      }
    }
    applyDamageToEnemy(e, dmg, kbVx, kbVz, strikeTag) {
      const isCounter = e.state === "windup";
      if (isCounter) {
        this.runCounterKOs++;
        this.combo += 2;
        this.comboTimer = 2.8;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        AudioManager.playSfx(this, "sfx_counter_ko", { volume: 0.85 });
        this.hitStopTimer = 0.095;
        this.cameras.main.shake(175, 0.015);
        this.spawnSparks(e.x, e.y - 65, 58879, 18);
        this.spawnSparks(e.x, e.y - 65, 16758531, 12);
        this.spawnFloatingText(e.x, e.y - 135, "COUNTER KO!", "#00e5ff", "15px");
        if (e.archetype === "boss") {
          const crit = dmg * 3;
          e.hp = Math.max(0, e.hp - crit);
          e.state = "hurt";
          e.stateTimer = 0.48;
          e.vx = kbVx * 0.7;
          e.vz = Math.max(kbVz, 120);
          e.warnBadge.setVisible(false);
          this.addScore(350);
          this.spawnFloatingText(e.x, e.y - 95, `-${crit} CRIT!`, "#ffb703", "13px");
          if (e.hp <= 0) this.knockoutEnemy(e, kbVx, 240, true);
        } else {
          this.addScore(250);
          this.knockoutEnemy(e, kbVx * 1.65, Math.max(kbVz, 260), true);
        }
        return;
      }
      e.hp = Math.max(0, e.hp - dmg);
      e.hitFlashTimer = 0.11;
      e.sprite.setTint(16777215).setTintMode(import_phaser3.default.TintModes.FILL);
      e.headOverlay.setTint(16777215).setTintMode(import_phaser3.default.TintModes.FILL);
      e.warnBadge.setVisible(false);
      this.combo++;
      this.comboTimer = 2.6;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.spawnSparks(e.x, e.y - 60, 16758531, 9);
      this.spawnFloatingText(
        e.x + import_phaser3.default.Math.Between(-10, 10),
        e.y - 96,
        strikeTag ? `${strikeTag} -${dmg}` : `-${dmg}`,
        "#ffd166",
        "11px"
      );
      if (dmg >= 25) {
        this.hitStopTimer = 0.055;
        this.cameras.main.shake(110, 8e-3);
      } else {
        this.hitStopTimer = 0.025;
        this.cameras.main.shake(60, 4e-3);
      }
      this.addScore(25 + this.combo * 5);
      if (e.hp <= 0) {
        this.knockoutEnemy(e, kbVx, Math.max(kbVz, 180), false);
      } else {
        if (e.archetype !== "boss" || dmg >= 26) {
          e.state = "hurt";
          e.stateTimer = e.archetype === "boss" ? 0.22 : 0.3;
          e.vx = kbVx * (e.archetype === "boss" ? 0.4 : 1);
          if (kbVz > 0) e.vz = kbVz * (e.archetype === "boss" ? 0.45 : 1);
        }
      }
    }
    knockoutEnemy(e, kbVx, kbVz, isCounter) {
      e.state = "ko";
      e.stateTimer = 0.85;
      e.vx = kbVx === 0 ? this.player.facing * 220 : kbVx;
      e.vz = kbVz;
      e.warnBadge.setVisible(false);
      e.hpBarBg?.setVisible(false);
      e.hpBarFill?.setVisible(false);
      this.runKOs++;
      this.addScore(e.archetype === "boss" ? 2e3 : isCounter ? 200 : 120);
      if (e.archetype === "boss") {
        AudioManager.playSfx(this, "sfx_explosion", { volume: 0.9 });
        this.hitStopTimer = 0.16;
        this.cameras.main.shake(380, 0.02);
        this.spawnSparks(e.x, e.y - 75, 16726876, 28);
        this.spawnSparks(e.x, e.y - 75, 16758531, 22);
        this.spawnFloatingText(e.x, e.y - 140, "OVERLORD DEFEATED!", "#ffb703", "14px");
      } else if (!isCounter) {
        this.spawnFloatingText(e.x, e.y - 110, "KO!", "#ff6b6b", "13px");
      }
    }
    updateWaves(_dt) {
      if (this.currentWaveIdx >= WAVES.length) return;
      const wave = WAVES[this.currentWaveIdx];
      this.currentBlock = wave.block;
      if (!this.waveTriggered) {
        if (this.player.x >= wave.triggerX) {
          this.waveTriggered = true;
          this.waveCleared = false;
          this.camMinX = wave.arenaX;
          this.camMaxX = wave.arenaX;
          this.goArrowText.setVisible(false);
          if (wave.block > 1 && this.currentWaveIdx % 2 === 0) {
            this.showBanner(BLOCK_NAMES[wave.block - 1], wave.block === 3 ? "#ff3b5c" : "#ffb703");
          }
          for (const sp of wave.spawns) {
            const spawnX = sp.side === "right" ? wave.arenaX + GAME_WIDTH + import_phaser3.default.Math.Between(10, 70) : wave.arenaX - import_phaser3.default.Math.Between(10, 60);
            const spawnY = import_phaser3.default.Math.Clamp(610 + sp.laneOffset, LANE_MIN_Y + 8, LANE_MAX_Y - 8);
            this.spawnEnemy(sp.archetype, spawnX, spawnY);
          }
        }
        return;
      }
      const aliveCount = this.enemies.filter((e) => e.state !== "ko").length;
      if (aliveCount === 0 && !this.waveCleared) {
        this.waveCleared = true;
        if (wave.dropPickup) {
          this.spawnPickup(wave.dropPickup, wave.arenaX + GAME_WIDTH * 0.6, 620);
        }
        if (this.currentWaveIdx === WAVES.length - 1) {
          this.time.delayedCall(950, () => {
            if (this.screenState === "playing") {
              this.endRun("victory");
            }
          });
        } else {
          this.currentWaveIdx++;
          this.waveTriggered = false;
          this.camMaxX = WORLD_WIDTH - GAME_WIDTH;
          this.goArrowText.setVisible(true);
          AudioManager.playSfx(this, "sfx_pickup", { volume: 0.4 });
        }
      }
    }
    pickEnemyFace() {
      if (globalSaveData.enemyFaceMode !== "mixed") {
        return globalSaveData.enemyFaceMode;
      }
      const all = [
        "beanie",
        "mohawk",
        "shades",
        "bruiser",
        "cyber"
      ];
      const picked = all[this.faceRoundRobin % all.length];
      this.faceRoundRobin++;
      return picked;
    }
    spawnEnemy(archetype, x, y) {
      const faceKey = this.pickEnemyFace();
      let tex = "enemy_punk_base";
      let walkAnim = "punk_walk_loop";
      let scale = PUNK_SCALE;
      let hp = 48;
      let damage = 11;
      let speed = 95;
      let headOffset = 95;
      let headScaleNormal = 0.145;
      if (archetype === "bruiser") {
        tex = "enemy_bruiser_base";
        walkAnim = "bruiser_walk_loop";
        scale = BRUISER_SCALE;
        hp = 88;
        damage = 18;
        speed = 74;
        headOffset = 104;
        headScaleNormal = 0.155;
      } else if (archetype === "ambusher") {
        tex = "enemy_ambusher_base";
        walkAnim = "ambusher_walk_loop";
        scale = AMBUSHER_SCALE;
        hp = 56;
        damage = 14;
        speed = 132;
        headOffset = 84;
        headScaleNormal = 0.14;
      } else if (archetype === "boss") {
        tex = "boss_overlord_base";
        walkAnim = "boss_walk_loop";
        scale = BOSS_SCALE;
        hp = 420;
        damage = 24;
        speed = 86;
        headOffset = 132;
        headScaleNormal = 0.15;
        this.bossSpawned = true;
        this.bossHudGroup.setVisible(true);
        AudioManager.playSfx(this, "sfx_boss_roar", { volume: 0.9 });
        this.showBanner("WARNING:\nARMORED OVERLORD!", "#ff3b5c");
      }
      const shadow = this.add.ellipse(x, y, archetype === "boss" ? 74 : 46, 15, 0, 0.55);
      const sprite = this.add.sprite(x, y, tex).setOrigin(0.5, 1).setScale(scale);
      sprite.play(walkAnim);
      const headOverlay = this.add.sprite(x, y - headOffset, "heads_sheet", HEAD_FRAME_MAP[faceKey].frame).setOrigin(0.5, 0.88);
      const warnBadge = this.add.text(x, y - headOffset - 54, "!", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "20px",
        color: "#ffb703",
        stroke: "#d90429",
        strokeThickness: 6,
        backgroundColor: "#090a14",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setVisible(false).setDepth(9100);
      let hpBarBg;
      let hpBarFill;
      if (archetype !== "boss") {
        hpBarBg = this.add.rectangle(x, y - headOffset - 36, 36, 5, 1448235).setDepth(y + 4);
        hpBarFill = this.add.rectangle(x - 18, y - headOffset - 36, 36, 5, 16735631).setOrigin(0, 0.5).setDepth(y + 5);
      }
      const entity = {
        id: this.nextEntityId++,
        archetype,
        faceKey,
        x,
        y,
        z: 0,
        vx: 0,
        vz: 0,
        facing: x > this.player.x ? -1 : 1,
        hp,
        maxHp: hp,
        damage,
        speed,
        scale,
        headOffsetFromFeet: headOffset,
        headScaleNormal,
        state: "walk",
        stateTimer: 0,
        attackCooldown: import_phaser3.default.Math.FloatBetween(0.5, 1.4),
        hitFlashTimer: 0,
        alreadyHitPlayerThisSwing: false,
        sprite,
        shadow,
        headOverlay,
        warnBadge,
        hpBarBg,
        hpBarFill
      };
      this.syncEnemyHeadAppearance(entity);
      if (archetype === "boss") {
        this.bossEntity = entity;
      }
      this.enemies.push(entity);
    }
    syncEnemyHeadAppearance(e) {
      const isBig = globalSaveData.headMode === "big";
      if (e.archetype === "boss") {
        e.headOverlay.setVisible(isBig);
        e.headOverlay.setFrame(HEAD_FRAME_MAP.cyber.frame);
        e.headOverlay.setTint(16726876);
        e.headOverlay.setScale(0.24);
        return;
      }
      const faceKey = globalSaveData.enemyFaceMode === "mixed" ? e.faceKey : globalSaveData.enemyFaceMode;
      e.headOverlay.setVisible(true);
      e.headOverlay.clearTint();
      e.headOverlay.setFrame(HEAD_FRAME_MAP[faceKey].frame);
      e.headOverlay.setScale(isBig ? 0.215 : e.headScaleNormal);
    }
    updateEnemies(dt) {
      const activeAttackers = this.enemies.filter(
        (en) => en.state === "windup" || en.state === "lunge"
      ).length;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.hitFlashTimer > 0) {
          e.hitFlashTimer -= dt;
          if (e.hitFlashTimer <= 0) {
            e.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
            e.headOverlay.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
            if (e.archetype === "boss") e.headOverlay.setTint(16726876);
          }
        }
        if (e.z > 0 || e.vz > 0) {
          e.z += e.vz * dt;
          e.vz -= GRAVITY * dt;
          if (e.z <= 0) {
            e.z = 0;
            e.vz = 0;
          }
        }
        if (e.state === "ko") {
          e.stateTimer -= dt;
          e.x += e.vx * dt;
          e.vx *= Math.pow(0.08, dt);
          e.sprite.setAlpha(Math.max(0, e.stateTimer / 0.85));
          e.headOverlay.setAlpha(Math.max(0, e.stateTimer / 0.85));
          e.sprite.setAngle(e.facing * -55);
          this.syncEnemyVisuals(e);
          if (Math.abs(e.vx) > 90) {
            for (const b of this.barrels) {
              if (!b.exploded && Math.abs(b.x - e.x) < 40 && Math.abs(b.y - e.y) < 35) {
                this.igniteBarrel(b);
              }
            }
          }
          if (e.stateTimer <= 0) {
            e.sprite.destroy();
            e.shadow.destroy();
            e.headOverlay.destroy();
            e.warnBadge.destroy();
            e.hpBarBg?.destroy();
            e.hpBarFill?.destroy();
            if (this.bossEntity === e) this.bossEntity = null;
            this.enemies.splice(i, 1);
          }
          continue;
        }
        if (e.state === "hurt") {
          e.stateTimer -= dt;
          e.x += e.vx * dt;
          e.vx *= Math.pow(0.08, dt);
          if (e.stateTimer <= 0 && e.z <= 0) {
            e.state = "walk";
            e.sprite.play(this.getWalkAnimKey(e.archetype), true);
          }
        } else if (e.state === "windup") {
          e.stateTimer -= dt;
          e.vx = 0;
          const flashOn = Math.floor(e.stateTimer * 18) % 2 === 0;
          e.warnBadge.setColor(flashOn ? "#ffb703" : "#ff3b5c");
          e.warnBadge.setScale(flashOn ? 1.15 : 0.95);
          e.warnBadge.setVisible(true);
          if (e.stateTimer <= 0) {
            e.warnBadge.setVisible(false);
            e.state = "lunge";
            e.stateTimer = e.archetype === "boss" ? 0.42 : 0.34;
            e.alreadyHitPlayerThisSwing = false;
            e.vx = e.facing * (e.archetype === "ambusher" ? 290 : e.archetype === "boss" ? 240 : 210);
            e.sprite.play(this.getLungeAnimKey(e.archetype), true);
          }
        } else if (e.state === "lunge") {
          e.stateTimer -= dt;
          e.x += e.vx * dt;
          e.vx *= Math.pow(0.15, dt);
          if (!e.alreadyHitPlayerThisSwing && e.stateTimer < 0.25) {
            const dx = Math.abs(e.x - this.player.x);
            const dy = Math.abs(e.y - this.player.y);
            if (dx <= (e.archetype === "boss" ? 68 : 54) && dy <= 38 && this.player.z < 46) {
              e.alreadyHitPlayerThisSwing = true;
              this.damagePlayer(e.damage, e.facing * 170);
            }
          }
          if (e.stateTimer <= 0) {
            e.state = "walk";
            e.attackCooldown = e.archetype === "boss" ? 1.1 : import_phaser3.default.Math.FloatBetween(1.1, 1.8);
            e.sprite.play(this.getWalkAnimKey(e.archetype), true);
          }
        } else {
          if (e.attackCooldown > 0) e.attackCooldown -= dt;
          const sideOffset = e.id % 2 === 0 ? 64 : -64;
          const targetX = this.player.x + sideOffset;
          const targetY = this.player.y + (e.id % 3 - 1) * 14;
          const dx = targetX - e.x;
          const dy = targetY - e.y;
          const distToPlayerX = Math.abs(this.player.x - e.x);
          const distToPlayerY = Math.abs(this.player.y - e.y);
          e.facing = this.player.x >= e.x ? 1 : -1;
          if (distToPlayerX <= (e.archetype === "boss" ? 118 : 96) && distToPlayerY <= 34 && e.attackCooldown <= 0 && activeAttackers < 2) {
            e.state = "windup";
            e.stateTimer = e.archetype === "bruiser" ? 0.9 : e.archetype === "boss" ? 0.85 : e.archetype === "ambusher" ? 0.65 : 0.72;
            e.sprite.play(this.getWindupAnimKey(e.archetype), true);
            AudioManager.playSfx(this, "sfx_telegraph", { volume: 0.42 });
          } else {
            const moveX = Math.abs(dx) > 10 ? Math.sign(dx) * e.speed : 0;
            const moveY = Math.abs(dy) > 8 ? Math.sign(dy) * (e.speed * 0.68) : 0;
            e.x += moveX * dt;
            e.y += moveY * dt;
          }
        }
        e.x = import_phaser3.default.Math.Clamp(e.x, this.camMinX - 40, this.camMaxX + GAME_WIDTH + 40);
        e.y = import_phaser3.default.Math.Clamp(e.y, LANE_MIN_Y, LANE_MAX_Y);
        this.syncEnemyVisuals(e);
      }
    }
    syncEnemyVisuals(e) {
      const visualY = e.y - e.z;
      e.shadow.setPosition(e.x, e.y).setDepth(e.y - 1);
      e.sprite.setPosition(e.x, visualY).setFlipX(e.facing < 0).setDepth(e.y);
      const bob = e.state === "walk" ? Math.sin(this.time.now * 0.015 + e.id) * 2 : 0;
      const lungeShift = e.state === "lunge" ? e.facing * 12 : e.state === "windup" ? -e.facing * 6 : 0;
      e.headOverlay.setPosition(e.x + lungeShift, visualY - e.headOffsetFromFeet + bob).setFlipX(e.facing < 0).setDepth(e.y + 1);
      e.warnBadge.setPosition(e.x, visualY - e.headOffsetFromFeet - 54);
      if (e.hpBarBg && e.hpBarFill) {
        e.hpBarBg.setPosition(e.x, visualY - e.headOffsetFromFeet - 36).setDepth(e.y + 4);
        e.hpBarFill.setPosition(e.x - 18, visualY - e.headOffsetFromFeet - 36).setDepth(e.y + 5).setSize(Math.max(0, 36 * (e.hp / e.maxHp)), 5);
      }
    }
    getWalkAnimKey(arch) {
      return arch === "boss" ? "boss_walk_loop" : arch === "bruiser" ? "bruiser_walk_loop" : arch === "ambusher" ? "ambusher_walk_loop" : "punk_walk_loop";
    }
    getWindupAnimKey(arch) {
      return arch === "boss" ? "boss_windup" : arch === "bruiser" ? "bruiser_windup" : arch === "ambusher" ? "ambusher_windup" : "punk_windup";
    }
    getLungeAnimKey(arch) {
      return arch === "boss" ? "boss_lunge" : arch === "bruiser" ? "bruiser_lunge" : arch === "ambusher" ? "ambusher_lunge" : "punk_lunge";
    }
    damagePlayer(dmg, kbVx) {
      const p = this.player;
      if (p.invulnTimer > 0 || this.screenState !== "playing") return;
      p.hp = Math.max(0, p.hp - dmg);
      p.invulnTimer = 0.72;
      p.flashTimer = 0.14;
      p.state = "hurt";
      p.stateTimer = 0.24;
      p.vx = kbVx;
      this.strikeHeld = false;
      this.strikeHoldTime = 0;
      this.combo = 0;
      this.playerSprite.setTint(16726876).setTintMode(import_phaser3.default.TintModes.FILL);
      AudioManager.playSfx(this, "sfx_hurt");
      this.cameras.main.shake(150, 0.012);
      this.spawnFloatingText(p.x, p.y - 115, `-${dmg}`, "#ff3b5c", "12px");
      if (p.hp <= 0) {
        this.endRun("gameover");
      }
    }
    igniteBarrel(b) {
      if (b.exploded) return;
      b.exploded = true;
      b.fuseTimer = 0.01;
      b.sprite.setFrame(1);
      AudioManager.playSfx(this, "sfx_explosion", { volume: 0.9 });
      this.cameras.main.shake(260, 0.018);
      this.hitStopTimer = 0.07;
      const ring = this.add.circle(b.x, b.y - 26, 20, 16743168, 0.85).setDepth(9e3);
      this.tweens.add({
        targets: ring,
        scale: 4.5,
        alpha: 0,
        duration: 280,
        onComplete: () => ring.destroy()
      });
      this.spawnSparks(b.x, b.y - 28, 16758531, 20);
      this.spawnSparks(b.x, b.y - 28, 16726876, 14);
      this.spawnFloatingText(b.x, b.y - 80, "BOOM!", "#ffb703", "16px");
      for (const e of [...this.enemies]) {
        if (e.state === "ko") continue;
        const dist = import_phaser3.default.Math.Distance.Between(b.x, b.y, e.x, e.y);
        if (dist <= 135) {
          const dir = e.x >= b.x ? 1 : -1;
          this.applyDamageToEnemy(e, 70, dir * 280, 240, "BLAST!");
        }
      }
      const pDist = import_phaser3.default.Math.Distance.Between(b.x, b.y, this.player.x, this.player.y);
      if (pDist <= 62) {
        this.damagePlayer(14, (this.player.x >= b.x ? 1 : -1) * 180);
      }
    }
    updateBarrels(_dt) {
    }
    updateVents(dt) {
      for (const v of this.vents) {
        if (v.hitCooldown > 0) v.hitCooldown -= dt;
        v.timer -= dt;
        v.steamRect.clear();
        if (v.phase === "idle") {
          v.sprite.setFrame(0);
          if (v.timer <= 0) {
            v.phase = "warning";
            v.timer = 1.25;
          }
        } else if (v.phase === "warning") {
          v.sprite.setFrame(1);
          const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 0.025);
          v.steamRect.fillStyle(16755251, 0.35 * pulse);
          v.steamRect.fillEllipse(v.x, v.y - 4, 48, 16);
          if (v.timer <= 0) {
            v.phase = "erupt";
            v.timer = 1.25;
            if (Math.abs(v.x - this.player.x) < 280) {
              AudioManager.playSfx(this, "sfx_steam", { volume: 0.45 });
            }
          }
        } else {
          v.sprite.setFrame(1);
          const jetH = 95 + Math.sin(this.time.now * 0.05) * 12;
          v.steamRect.fillStyle(14744572, 0.72);
          v.steamRect.fillRect(v.x - 16, v.y - jetH, 32, jetH);
          v.steamRect.fillStyle(58879, 0.35);
          v.steamRect.fillRect(v.x - 22, v.y - jetH * 0.85, 44, jetH * 0.85);
          if (v.hitCooldown <= 0) {
            for (const e of [...this.enemies]) {
              if (e.state === "ko") continue;
              if (Math.abs(e.x - v.x) < 34 && Math.abs(e.y - v.y) < 26 && e.z < 50) {
                v.hitCooldown = 0.45;
                this.applyDamageToEnemy(e, 24, 0, 260, "STEAM!");
              }
            }
            if (Math.abs(this.player.x - v.x) < 30 && Math.abs(this.player.y - v.y) < 24 && this.player.z < 45) {
              v.hitCooldown = 0.55;
              this.damagePlayer(10, -this.player.facing * 120);
            }
          }
          if (v.timer <= 0) {
            v.phase = "idle";
            v.timer = 3.2;
          }
        }
      }
    }
    spawnPickup(type, x, y) {
      const shadow = this.add.ellipse(x, y, 36, 12, 0, 0.5).setDepth(y - 1);
      const sprite = this.add.sprite(x, y - 14, "jacket_upgrade", type === "power_jacket" ? 0 : 1).setOrigin(0.5, 0.5).setScale(0.16).setDepth(y);
      const label = this.add.text(x, y - 48, type === "power_jacket" ? "POWER JACKET" : "FLURRY GEAR", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: type === "power_jacket" ? "#ffb703" : "#00e5ff",
        stroke: "#090a14",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(y + 2);
      this.pickups.push({
        id: this.nextEntityId++,
        type,
        x,
        y,
        bobPhase: 0,
        sprite,
        shadow,
        label
      });
    }
    updatePickups(dt) {
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.bobPhase += dt * 4;
        pk.sprite.y = pk.y - 18 + Math.sin(pk.bobPhase) * 5;
        const dist = import_phaser3.default.Math.Distance.Between(this.player.x, this.player.y, pk.x, pk.y);
        if (dist < 44) {
          AudioManager.playSfx(this, "sfx_pickup", { volume: 0.75 });
          if (pk.type === "power_jacket") {
            this.player.powerLevel++;
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 30);
            this.spawnFloatingText(pk.x, pk.y - 60, "POWER UP! +35% DMG", "#ffb703", "12px");
          } else {
            this.player.flurryLevel++;
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
            this.spawnFloatingText(pk.x, pk.y - 60, "FLURRY EXTENDED!", "#00e5ff", "12px");
          }
          this.addScore(150);
          pk.sprite.destroy();
          pk.shadow.destroy();
          pk.label.destroy();
          this.pickups.splice(i, 1);
        }
      }
    }
    updateCameraAndParallax(_dt) {
      const desiredCamX = import_phaser3.default.Math.Clamp(this.player.x - GAME_WIDTH * 0.38, this.camMinX, this.camMaxX);
      this.camX = import_phaser3.default.Math.Linear(this.camX, desiredCamX, 0.14);
      this.cameras.main.scrollX = this.camX;
      this.skyline.tilePositionX = this.camX * 0.16;
      this.buildings.tilePositionX = this.camX * 0.55;
      this.street.tilePositionX = this.camX * 1;
      if (this.goArrowText.visible) {
        this.goArrowText.setAlpha(0.5 + 0.5 * Math.sin(this.time.now * 0.012));
      }
    }
    addScore(points) {
      this.score += points;
    }
    updateComboAndHud(dt) {
      if (this.combo > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 0;
        }
      }
      const hpPct = import_phaser3.default.Math.Clamp(this.player.hp / this.player.maxHp, 0, 1);
      this.hpFill.setSize(174 * hpPct, 12);
      this.hpFill.setFillStyle(hpPct > 0.35 ? 58879 : 16726876);
      this.hpText.setText(`${this.player.hp}/${this.player.maxHp}`);
      this.upgradeText.setText(`PWR LV.${this.player.powerLevel}  \u2022  FLR LV.${this.player.flurryLevel}`);
      this.scoreText.setText(`SCORE ${String(this.score).padStart(6, "0")}`);
      const waveDisplay = Math.min(WAVES.length, this.currentWaveIdx + 1);
      this.blockWaveText.setText(`BLK ${this.currentBlock}/${TOTAL_BLOCKS} \u2022 WV ${waveDisplay}/${WAVES.length}`);
      if (this.combo >= 2) {
        this.comboText.setText(`${this.combo} HIT`).setVisible(true);
        this.comboSubText.setText("COMBO!").setVisible(true);
      } else {
        this.comboText.setVisible(false);
        this.comboSubText.setVisible(false);
      }
      if (this.bossSpawned && this.bossEntity) {
        this.bossHudGroup.setVisible(true);
        const bPct = import_phaser3.default.Math.Clamp(this.bossEntity.hp / this.bossEntity.maxHp, 0, 1);
        this.bossHpFill.setSize(250 * bPct, 10);
      } else {
        this.bossHudGroup.setVisible(false);
      }
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = import_phaser3.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser3.default.Math.FloatBetween(18, 62);
        const spark = this.add.rectangle(x, y, 5, 5, color).setDepth(9e3);
        this.tweens.add({
          targets: spark,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          scale: 0.2,
          alpha: 0,
          duration: import_phaser3.default.Math.Between(140, 260),
          onComplete: () => spark.destroy()
        });
      }
    }
    spawnDustPuff(x, y, count) {
      for (let i = 0; i < count; i++) {
        const puff = this.add.circle(x + import_phaser3.default.Math.Between(-16, 16), y - 2, import_phaser3.default.Math.Between(3, 6), 9358054, 0.45).setDepth(y - 1);
        this.tweens.add({
          targets: puff,
          x: puff.x + import_phaser3.default.Math.Between(-18, 18),
          y: puff.y - import_phaser3.default.Math.Between(6, 16),
          alpha: 0,
          duration: 240,
          onComplete: () => puff.destroy()
        });
      }
    }
    spawnFloatingText(x, y, msg, color, size) {
      const safeX = import_phaser3.default.Math.Clamp(x, this.camX + 82, this.camX + GAME_WIDTH - 82);
      const txt = this.add.text(safeX, y, msg, {
        fontFamily: "PressStart2P, monospace",
        fontSize: size,
        color,
        stroke: "#090a14",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(9200);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 620,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    showBanner(msg, color) {
      this.bannerText.setText(msg).setColor(color).setAlpha(1).setVisible(true);
      this.tweens.killTweensOf(this.bannerText);
      this.tweens.add({
        targets: this.bannerText,
        alpha: 0,
        delay: 1400,
        duration: 500,
        onComplete: () => this.bannerText.setVisible(false)
      });
    }
    toggleMute() {
      const next = !globalSaveData.muted;
      setGlobalSaveData({ ...globalSaveData, muted: next });
      AudioManager.setMuted(next, this);
      this.muteIconText.setText(next ? "X" : "\u266A");
      this.muteIconText.setColor(next ? "#ff6b6b" : "#ffb703");
      this.pauseMuteBtnLabel?.setText(`AUDIO: ${next ? "MUTED" : "ON"}`);
      persistSaveData(globalSaveData).catch(() => {
      });
    }
    togglePause() {
      if (this.screenState === "playing") {
        this.screenState = "paused";
        setTouchGamepadGameplay(false);
        this.openPauseModal();
        this.syncWindowGame();
      } else if (this.screenState === "paused") {
        this.closeModal();
        this.screenState = "playing";
        setTouchGamepadGameplay(true);
        this.syncWindowGame();
      }
    }
    toggleHeadModeLive() {
      const next = globalSaveData.headMode === "normal" ? "big" : "normal";
      setGlobalSaveData({ ...globalSaveData, headMode: next });
      this.syncPlayerHeadAppearance();
      for (const e of this.enemies) {
        this.syncEnemyHeadAppearance(e);
      }
      this.pauseHeadBtnLabel?.setText(`HEAD SIZE: ${next === "big" ? "BIG HEAD" : "NORMAL"}`);
      persistSaveData(globalSaveData).catch(() => {
      });
      this.syncWindowGame();
    }
    cycleEnemyFacesLive() {
      const idx = ENEMY_FACE_ORDER.indexOf(globalSaveData.enemyFaceMode);
      const next = ENEMY_FACE_ORDER[(idx + 1) % ENEMY_FACE_ORDER.length];
      setGlobalSaveData({ ...globalSaveData, enemyFaceMode: next });
      for (const e of this.enemies) {
        this.syncEnemyHeadAppearance(e);
      }
      this.pauseFaceBtnLabel?.setText(`ENEMIES: ${ENEMY_FACE_LABELS[next]}`);
      persistSaveData(globalSaveData).catch(() => {
      });
      this.syncWindowGame();
    }
    openPauseModal() {
      this.modalContainer.removeAll(true);
      const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 329489, 0.72);
      const panel = this.add.graphics();
      panel.fillStyle(724511, 0.96);
      panel.lineStyle(3, 58879, 1);
      panel.fillRoundedRect(42, 185, GAME_WIDTH - 84, 410, 8);
      panel.strokeRoundedRect(42, 185, GAME_WIDTH - 84, 410, 8);
      const title = this.add.text(GAME_WIDTH / 2, 224, "PAUSED", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "22px",
        color: "#ffb703"
      }).setOrigin(0.5);
      this.modalContainer.add([dim, panel, title]);
      this.addModalButton(GAME_WIDTH / 2, 286, 260, 44, "RESUME", 16743168, 16758531, "#090a14", () => {
        this.togglePause();
      });
      this.pauseHeadBtnLabel = this.addModalButton(
        GAME_WIDTH / 2,
        344,
        290,
        40,
        `HEAD SIZE: ${globalSaveData.headMode === "big" ? "BIG HEAD" : "NORMAL"}`,
        1450045,
        58879,
        "#ffffff",
        () => this.toggleHeadModeLive()
      );
      this.pauseFaceBtnLabel = this.addModalButton(
        GAME_WIDTH / 2,
        396,
        290,
        40,
        `ENEMIES: ${ENEMY_FACE_LABELS[globalSaveData.enemyFaceMode]}`,
        1775416,
        16735631,
        "#ffffff",
        () => this.cycleEnemyFacesLive()
      );
      this.pauseMuteBtnLabel = this.addModalButton(
        GAME_WIDTH / 2,
        448,
        240,
        38,
        `AUDIO: ${globalSaveData.muted ? "MUTED" : "ON"}`,
        1316904,
        9358054,
        "#e0fbfc",
        () => this.toggleMute()
      );
      this.addModalButton(
        GAME_WIDTH / 2,
        512,
        240,
        40,
        "TITLE SCREEN",
        2822176,
        16726876,
        "#ffffff",
        () => {
          this.saveProgressNow();
          this.scene.start("TitleScene");
        }
      );
      this.modalContainer.setVisible(true);
    }
    endRun(outcome) {
      if (this.screenState === "victory" || this.screenState === "gameover") return;
      this.screenState = outcome;
      setTouchGamepadGameplay(false);
      this.saveProgressNow();
      this.modalContainer.removeAll(true);
      const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 329489, 0.78);
      const borderCol = outcome === "victory" ? 16758531 : 16726876;
      const panel = this.add.graphics();
      panel.fillStyle(724511, 0.96);
      panel.lineStyle(3, borderCol, 1);
      panel.fillRoundedRect(30, 155, GAME_WIDTH - 60, 470, 8);
      panel.strokeRoundedRect(30, 155, GAME_WIDTH - 60, 470, 8);
      const heading = this.add.text(GAME_WIDTH / 2, 206, outcome === "victory" ? "VICTORY!" : "KNOCKED OUT!", {
        fontFamily: "PressStart2P, monospace",
        fontSize: outcome === "victory" ? "24px" : "21px",
        color: outcome === "victory" ? "#ffb703" : "#ff3b5c",
        stroke: "#090a14",
        strokeThickness: 6
      }).setOrigin(0.5);
      const sub = this.add.text(
        GAME_WIDTH / 2,
        244,
        outcome === "victory" ? "THE STREETS ARE SAFE AGAIN!" : "THE SYNDICATE TOOK THE BLOCK",
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: "12px",
          color: "#8ecae6"
        }
      ).setOrigin(0.5);
      const statsRows = [
        ["FINAL SCORE", String(this.score).padStart(6, "0"), "#ffb703"],
        ["MAX COMBO", `${this.maxCombo} HIT`, "#00e5ff"],
        ["CRIMINALS KO", String(this.runKOs), "#ffffff"],
        ["COUNTER KOs", String(this.runCounterKOs), "#ff5d8f"],
        ["BEST SCORE", String(globalSaveData.bestScore).padStart(6, "0"), "#ffd166"]
      ];
      this.modalContainer.add([dim, panel, heading, sub]);
      for (let i = 0; i < statsRows.length; i++) {
        const ry = 290 + i * 34;
        const lbl = this.add.text(64, ry, statsRows[i][0], {
          fontFamily: "Silkscreen, monospace",
          fontSize: "13px",
          color: "#b8c4e0"
        });
        const val = this.add.text(GAME_WIDTH - 64, ry, statsRows[i][1], {
          fontFamily: "PressStart2P, monospace",
          fontSize: "13px",
          color: statsRows[i][2]
        }).setOrigin(1, 0);
        this.modalContainer.add([lbl, val]);
      }
      this.addModalButton(
        GAME_WIDTH / 2,
        492,
        270,
        48,
        "PLAY AGAIN",
        16743168,
        16758531,
        "#090a14",
        () => this.scene.restart()
      );
      this.addModalButton(
        GAME_WIDTH / 2,
        556,
        270,
        42,
        "TITLE SCREEN",
        1450045,
        58879,
        "#ffffff",
        () => this.scene.start("TitleScene")
      );
      this.modalContainer.setScrollFactor(0, 0, true);
      this.modalContainer.setVisible(true);
      this.syncWindowGame();
    }
    addModalButton(x, y, w, h, text, fillColor, borderColor, textColor, onClick) {
      const bg = this.add.rectangle(x, y, w, h, fillColor, 0.96).setStrokeStyle(3, borderColor).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const label = this.add.text(x, y, text, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: textColor
      }).setScrollFactor(0).setOrigin(0.5);
      bg.on("pointerover", () => {
        bg.setFillStyle(borderColor, 1);
        if (textColor === "#ffffff") label.setColor("#090a14");
      });
      bg.on("pointerout", () => {
        bg.setFillStyle(fillColor, 0.96);
        label.setColor(textColor);
      });
      bg.on("pointerdown", (_p, _lx, _ly, event) => {
        event.stopPropagation();
        AudioManager.playSfx(this, "sfx_click");
        onClick();
      });
      this.modalContainer.add([bg, label]);
      return label;
    }
    closeModal() {
      this.modalContainer.setVisible(false);
      this.modalContainer.removeAll(true);
    }
    buildSaveSnapshot() {
      const unsavedKOs = Math.max(0, this.runKOs - this.savedRunKOs);
      return {
        ...globalSaveData,
        bestScore: Math.max(globalSaveData.bestScore, this.score),
        maxCombo: Math.max(globalSaveData.maxCombo, this.maxCombo),
        lifetimeKOs: globalSaveData.lifetimeKOs + unsavedKOs
      };
    }
    saveProgressNow() {
      const updated = this.buildSaveSnapshot();
      this.savedRunKOs = this.runKOs;
      setGlobalSaveData(updated);
      persistSaveData(updated).catch(() => {
      });
    }
    syncWindowGame() {
      const unsavedKOs = Math.max(0, this.runKOs - this.savedRunKOs);
      window.game = {
        state: {
          screen: this.screenState,
          score: this.score,
          lives: this.player.hp > 0 ? 1 : 0,
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          combo: this.combo,
          maxCombo: this.maxCombo,
          block: this.currentBlock,
          wave: Math.min(WAVES.length, this.currentWaveIdx + 1),
          enemiesAlive: this.enemies.filter((e) => e.state !== "ko").length,
          headMode: globalSaveData.headMode,
          enemyFaceMode: globalSaveData.enemyFaceMode,
          player: {
            x: Math.round(this.player.x),
            y: Math.round(this.player.y),
            z: Math.round(this.player.z),
            facing: this.player.facing,
            state: this.player.state,
            powerLevel: this.player.powerLevel,
            flurryLevel: this.player.flurryLevel
          },
          bestScore: Math.max(globalSaveData.bestScore, this.score),
          lifetimeKOs: globalSaveData.lifetimeKOs + unsavedKOs
        },
        sim: (seconds) => {
          if (this.screenState !== "playing") return;
          const step = 1 / 60;
          this.simAccum += Math.max(0, seconds);
          while (this.simAccum >= step) {
            this.stepSimulation(step);
            this.simAccum -= step;
          }
        },
        pause: () => {
          if (this.screenState === "playing") this.togglePause();
        },
        resume: () => {
          if (this.screenState === "paused") this.togglePause();
        },
        toggleHeadMode: () => this.toggleHeadModeLive()
      };
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser4.default.Scene {
    skyline;
    buildings;
    street;
    heroPreview;
    heroHeadOverlay;
    enemyPreview;
    enemyHeadOverlay;
    headBtnLabel;
    faceBtnLabel;
    muteBtnLabel;
    previewFaceIndex = 0;
    faceCycleTimer = 0;
    starting = false;
    constructor() {
      super("TitleScene");
    }
    create() {
      this.starting = false;
      setTouchGamepadGameplay(false);
      this.skyline = this.add.tileSprite(0, 0, GAME_WIDTH, 470, "bg_skyline").setOrigin(0, 0).setTileScale(0.45, 0.45);
      this.buildings = this.add.tileSprite(0, STREET_CURB_Y + 8, GAME_WIDTH, 430, "bg_buildings").setOrigin(0, 1).setTileScale(0.42, 0.42);
      this.street = this.add.tileSprite(0, STREET_CURB_Y - 2, GAME_WIDTH, GAME_HEIGHT - STREET_CURB_Y + 2, "bg_street").setOrigin(0, 0).setTileScale(0.34, 0.34);
      const topGrad = this.add.graphics();
      topGrad.fillGradientStyle(395284, 395284, 395284, 395284, 0.82, 0.82, 0, 0);
      topGrad.fillRect(0, 0, GAME_WIDTH, 240);
      for (const lx of [90, 240, 385]) {
        this.add.ellipse(lx, 515, 110, 38, 16755251, 0.14).setBlendMode(import_phaser4.default.BlendModes.ADD);
      }
      const stageY = 668;
      this.add.ellipse(155, stageY, 64, 18, 0, 0.55);
      this.add.ellipse(295, stageY, 64, 18, 0, 0.55);
      this.heroPreview = this.add.sprite(155, stageY, "hero_walk").setOrigin(0.5, 1).setScale(HERO_SCALE);
      this.heroPreview.play("hero_walk_loop");
      this.heroHeadOverlay = this.add.sprite(155, stageY - 96, "heads_sheet", HERO_HEAD_FRAME).setOrigin(0.5, 0.88);
      this.enemyPreview = this.add.sprite(295, stageY, "punk_walk").setOrigin(0.5, 1).setScale(PUNK_SCALE).setFlipX(true);
      this.enemyPreview.play("punk_walk_loop");
      this.enemyHeadOverlay = this.add.sprite(295, stageY - 95, "heads_sheet", 0).setOrigin(0.5, 0.88).setFlipX(true);
      this.refreshPreviewHeads();
      this.add.text(GAME_WIDTH / 2, 54, "ONE STROKE", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "30px",
        color: "#ffb703",
        stroke: "#090a14",
        strokeThickness: 8
      }).setOrigin(0.5);
      this.add.text(GAME_WIDTH / 2, 96, "STRIKE", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "38px",
        color: "#00e5ff",
        stroke: "#090a14",
        strokeThickness: 9
      }).setOrigin(0.5);
      this.add.text(GAME_WIDTH / 2, 134, "MIDNIGHT STREET BRAWLER", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffd166",
        stroke: "#090a14",
        strokeThickness: 4
      }).setOrigin(0.5);
      const statsBg = this.add.graphics();
      statsBg.fillStyle(724509, 0.9);
      statsBg.lineStyle(2, 58879, 0.8);
      statsBg.fillRoundedRect(20, 154, GAME_WIDTH - 40, 76, 6);
      statsBg.strokeRoundedRect(20, 154, GAME_WIDTH - 40, 76, 6);
      const colX = [90, 225, 360];
      const labels = ["BEST SCORE", "MAX COMBO", "LIFETIME KOs"];
      const values = [
        String(globalSaveData.bestScore).padStart(6, "0"),
        `${globalSaveData.maxCombo} HIT`,
        String(globalSaveData.lifetimeKOs)
      ];
      for (let i = 0; i < 3; i++) {
        this.add.text(colX[i], 173, labels[i], {
          fontFamily: "Silkscreen, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#8ecae6"
        }).setOrigin(0.5);
        this.add.text(colX[i], 203, values[i], {
          fontFamily: "PressStart2P, monospace",
          fontSize: "13px",
          color: i === 0 ? "#ffb703" : i === 1 ? "#00e5ff" : "#ff6b6b"
        }).setOrigin(0.5);
      }
      this.createArcadeButton(
        GAME_WIDTH / 2,
        276,
        280,
        54,
        "PLAY",
        16743168,
        16758531,
        "#090a14",
        "22px",
        () => this.startGame()
      );
      this.headBtnLabel = this.createArcadeButton(
        GAME_WIDTH / 2,
        344,
        320,
        40,
        this.getHeadBtnText(),
        1450045,
        58879,
        "#ffffff",
        "14px",
        () => this.toggleHeadMode()
      );
      this.faceBtnLabel = this.createArcadeButton(
        GAME_WIDTH / 2,
        394,
        320,
        40,
        this.getFaceBtnText(),
        1775416,
        16735631,
        "#ffffff",
        "14px",
        () => this.cycleEnemyFaces()
      );
      this.muteBtnLabel = this.createArcadeButton(
        GAME_WIDTH / 2,
        444,
        210,
        36,
        this.getMuteBtnText(),
        1316904,
        9358054,
        "#e0fbfc",
        "13px",
        () => this.toggleMute()
      );
      const helpBg = this.add.graphics();
      helpBg.fillStyle(592662, 0.9);
      helpBg.lineStyle(2, 16758531, 0.55);
      helpBg.fillRoundedRect(14, 700, GAME_WIDTH - 28, 84, 6);
      helpBg.strokeRoundedRect(14, 700, GAME_WIDTH - 28, 84, 6);
      this.add.text(GAME_WIDTH / 2, 722, "WASD/ARROWS: MOVE  \u2022  SPACE: JUMP", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f8f9fa"
      }).setOrigin(0.5);
      this.add.text(GAME_WIDTH / 2, 744, "J/Z/CLICK: STRIKE (FAR/MID/CLOSE)", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffb703"
      }).setOrigin(0.5);
      this.add.text(GAME_WIDTH / 2, 766, "TAP: FLURRY \u2022 HOLD: 2X CHARGE/GRAB", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00e5ff"
      }).setOrigin(0.5);
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.syncWindowGame();
    }
    createArcadeButton(x, y, w, h, text, fillColor, borderColor, textColor, fontSize, onClick) {
      const container = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (hover) => {
        bg.clear();
        bg.fillStyle(hover ? borderColor : fillColor, 0.96);
        bg.lineStyle(3, hover ? 16777215 : borderColor, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
      };
      draw(false);
      const label = this.add.text(0, 0, text, {
        fontFamily: fontSize === "22px" ? "PressStart2P, monospace" : "Silkscreen, monospace",
        fontSize,
        fontStyle: "bold",
        color: textColor
      }).setOrigin(0.5);
      container.add([bg, label]);
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerover", () => {
        draw(true);
        if (textColor === "#ffffff") label.setColor("#090a14");
        container.setScale(1.03);
      });
      container.on("pointerout", () => {
        draw(false);
        label.setColor(textColor);
        container.setScale(1);
      });
      container.on("pointerdown", () => {
        AudioManager.unlockAndPlayBgm(this);
        AudioManager.playSfx(this, "sfx_click");
        onClick();
      });
      return label;
    }
    getHeadBtnText() {
      return `HEAD SIZE: ${globalSaveData.headMode === "big" ? "BIG HEAD" : "NORMAL"}`;
    }
    getFaceBtnText() {
      return `ENEMIES: ${ENEMY_FACE_LABELS[globalSaveData.enemyFaceMode]}`;
    }
    getMuteBtnText() {
      return `AUDIO: ${globalSaveData.muted ? "MUTED" : "ON"}`;
    }
    toggleHeadMode() {
      const next = globalSaveData.headMode === "normal" ? "big" : "normal";
      setGlobalSaveData({ ...globalSaveData, headMode: next });
      this.headBtnLabel.setText(this.getHeadBtnText());
      this.refreshPreviewHeads();
      persistSaveData(globalSaveData).catch(() => {
      });
      this.syncWindowGame();
    }
    cycleEnemyFaces() {
      const idx = ENEMY_FACE_ORDER.indexOf(globalSaveData.enemyFaceMode);
      const next = ENEMY_FACE_ORDER[(idx + 1) % ENEMY_FACE_ORDER.length];
      setGlobalSaveData({ ...globalSaveData, enemyFaceMode: next });
      this.faceBtnLabel.setText(this.getFaceBtnText());
      this.refreshPreviewHeads();
      persistSaveData(globalSaveData).catch(() => {
      });
      this.syncWindowGame();
    }
    toggleMute() {
      const next = !globalSaveData.muted;
      setGlobalSaveData({ ...globalSaveData, muted: next });
      AudioManager.setMuted(next, this);
      this.muteBtnLabel.setText(this.getMuteBtnText());
      persistSaveData(globalSaveData).catch(() => {
      });
    }
    refreshPreviewHeads() {
      const isBig = globalSaveData.headMode === "big";
      this.heroHeadOverlay.setVisible(isBig);
      this.heroHeadOverlay.setScale(isBig ? 0.21 : 0.12);
      let faceKey;
      if (globalSaveData.enemyFaceMode === "mixed") {
        const keys = ["beanie", "mohawk", "shades", "bruiser", "cyber"];
        faceKey = keys[this.previewFaceIndex % keys.length];
      } else {
        faceKey = globalSaveData.enemyFaceMode;
      }
      this.enemyHeadOverlay.setFrame(HEAD_FRAME_MAP[faceKey].frame);
      this.enemyHeadOverlay.setScale(isBig ? 0.21 : 0.145);
    }
    startGame() {
      if (this.starting) return;
      this.starting = true;
      AudioManager.unlockAndPlayBgm(this);
      AudioManager.playSfx(this, "sfx_click");
      this.scene.start("StreetScene");
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.skyline.tilePositionX += 14 * dt;
      this.buildings.tilePositionX += 42 * dt;
      this.street.tilePositionX += 85 * dt;
      const bob = Math.sin(this.time.now * 0.012) * 2;
      this.heroHeadOverlay.y = 668 - 96 + bob;
      this.enemyHeadOverlay.y = 668 - 95 - bob;
      if (globalSaveData.enemyFaceMode === "mixed") {
        this.faceCycleTimer += dt;
        if (this.faceCycleTimer >= 1.1) {
          this.faceCycleTimer = 0;
          this.previewFaceIndex = (this.previewFaceIndex + 1) % 5;
          this.refreshPreviewHeads();
        }
      }
    }
    syncWindowGame() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 1,
          hp: 120,
          maxHp: 120,
          combo: 0,
          maxCombo: globalSaveData.maxCombo,
          block: 1,
          wave: 1,
          enemiesAlive: 0,
          headMode: globalSaveData.headMode,
          enemyFaceMode: globalSaveData.enemyFaceMode,
          player: {
            x: 155,
            y: 668,
            z: 0,
            facing: 1,
            state: "idle",
            powerLevel: 0,
            flurryLevel: 0
          },
          bestScore: globalSaveData.bestScore,
          lifetimeKOs: globalSaveData.lifetimeKOs
        },
        sim: (seconds) => {
          const ms = Math.max(0, seconds * 1e3);
          this.update(this.time.now + ms, ms);
        },
        pause: () => {
        },
        resume: () => {
        },
        toggleHeadMode: () => this.toggleHeadMode()
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: "#070914",
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: import_phaser5.default.Scale.FIT,
      autoCenter: import_phaser5.default.Scale.CENTER_BOTH
    },
    scene: [BootScene, TitleScene, StreetScene]
  };
  var game = new import_phaser5.default.Game(config);
  window.addEventListener("resize", () => {
    if (game.isBooted && game.canvas && game.scale.canvas) {
      game.scale.refresh();
    }
  });
  var canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURyd3dPVy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb25zdGFudHMudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL1N0cmVldFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHQU1FX0hFSUdIVCwgR0FNRV9XSURUSCB9IGZyb20gJy4vY29uc3RhbnRzJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBTdHJlZXRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0cmVldFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogR0FNRV9XSURUSCxcbiAgaGVpZ2h0OiBHQU1FX0hFSUdIVCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA3MDkxNCcsXG4gIHBpeGVsQXJ0OiB0cnVlLFxuICByb3VuZFBpeGVsczogdHJ1ZSxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuRklULFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5DRU5URVJfQk9USCxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIFN0cmVldFNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgaWYgKGdhbWUuaXNCb290ZWQgJiYgZ2FtZS5jYW52YXMgJiYgZ2FtZS5zY2FsZS5jYW52YXMpIHtcbiAgICBnYW1lLnNjYWxlLnJlZnJlc2goKTtcbiAgfVxufSk7XG5cbmNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuaWYgKGNhbnZhcykge1xuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IEVuZW15RmFjZU1vZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdBTUVfV0lEVEggPSA0NTA7XG5leHBvcnQgY29uc3QgR0FNRV9IRUlHSFQgPSA4MDA7XG5cbi8vIFN0cmVldCBnZW9tZXRyeSBpbiB3b3JsZCBjb29yZGluYXRlc1xuZXhwb3J0IGNvbnN0IFNUUkVFVF9DVVJCX1kgPSA0NTg7XG5leHBvcnQgY29uc3QgTEFORV9NSU5fWSA9IDQ4MjtcbmV4cG9ydCBjb25zdCBMQU5FX01BWF9ZID0gNzQ2O1xuXG4vLyAzIGNpdHkgYmxvY2tzIGxlbmd0aCAoaW4gd29ybGQgWCBwaXhlbHMpXG5leHBvcnQgY29uc3QgQkxPQ0tfV0lEVEggPSAxMzUwO1xuZXhwb3J0IGNvbnN0IFRPVEFMX0JMT0NLUyA9IDM7XG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSBCTE9DS19XSURUSCAqIFRPVEFMX0JMT0NLUyArIDIwMDsgLy8gNDI1MCBweFxuXG4vLyBQbGF5ZXIgdHVuaW5nXG5leHBvcnQgY29uc3QgUExBWUVSX01BWF9IUCA9IDEyMDtcbmV4cG9ydCBjb25zdCBQTEFZRVJfU1BFRURfWCA9IDIxNTtcbmV4cG9ydCBjb25zdCBQTEFZRVJfU1BFRURfWSA9IDE0ODtcbmV4cG9ydCBjb25zdCBKVU1QX1ZFTE9DSVRZID0gNDcwO1xuZXhwb3J0IGNvbnN0IEdSQVZJVFkgPSAxMjgwO1xuXG4vLyBTdHJpa2UgcHJveGltaXR5IHRocmVzaG9sZHMgKHB4KVxuZXhwb3J0IGNvbnN0IENMT1NFX1JBTkdFID0gNTQ7XG5leHBvcnQgY29uc3QgTUlEX1JBTkdFID0gMTEyO1xuZXhwb3J0IGNvbnN0IEZBUl9SQU5HRSA9IDIwNTtcbmV4cG9ydCBjb25zdCBMQU5FX0hJVF9UT0xFUkFOQ0UgPSA0ODtcblxuLy8gVGFwIC8gSG9sZCB0aW1pbmdzIChzZWNvbmRzKVxuZXhwb3J0IGNvbnN0IEZMVVJSWV9UQVBfV0lORE9XID0gMC4zNjtcbmV4cG9ydCBjb25zdCBDSEFSR0VfSE9MRF9USFJFU0hPTEQgPSAwLjQyO1xuXG4vLyBIZWFkIHNoZWV0IGZyYW1lIGluZGljZXMgaW4gYXNzZXRzL3Nwcml0ZXMvaGVhZHNfc2hlZXRfNHgyLnBuZ1xuZXhwb3J0IGNvbnN0IEhFQURfRlJBTUVfTUFQOiBSZWNvcmQ8RXhjbHVkZTxFbmVteUZhY2VNb2RlLCAnbWl4ZWQnPiwgeyBmcmFtZTogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICBiZWFuaWU6IHsgZnJhbWU6IDAsIGxhYmVsOiAnQkVBTklFIFBVTksnIH0sXG4gIG1vaGF3azogeyBmcmFtZTogMSwgbGFiZWw6ICdNT0hBV0sgQlJBV0xFUicgfSxcbiAgc2hhZGVzOiB7IGZyYW1lOiAyLCBsYWJlbDogJ1NIQURFUyBUSFVHJyB9LFxuICBicnVpc2VyOiB7IGZyYW1lOiA0LCBsYWJlbDogJ1NDT1dMSU5HIEJSVUlTRVInIH0sXG4gIGN5YmVyOiB7IGZyYW1lOiA1LCBsYWJlbDogJ0NZQkVSIFZJU09SJyB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEhFUk9fSEVBRF9GUkFNRSA9IDY7XG5cbmV4cG9ydCBjb25zdCBFTkVNWV9GQUNFX09SREVSOiBFbmVteUZhY2VNb2RlW10gPSBbXG4gICdtaXhlZCcsXG4gICdiZWFuaWUnLFxuICAnbW9oYXdrJyxcbiAgJ3NoYWRlcycsXG4gICdicnVpc2VyJyxcbiAgJ2N5YmVyJyxcbl07XG5cbmV4cG9ydCBjb25zdCBFTkVNWV9GQUNFX0xBQkVMUzogUmVjb3JkPEVuZW15RmFjZU1vZGUsIHN0cmluZz4gPSB7XG4gIG1peGVkOiAnQUxMIDUgRkFDRVMnLFxuICBiZWFuaWU6ICdCRUFOSUUgUFVOSycsXG4gIG1vaGF3azogJ01PSEFXSyBCUkFXTEVSJyxcbiAgc2hhZGVzOiAnU0hBREVTIFRIVUcnLFxuICBicnVpc2VyOiAnU0NPV0xJTkcgQlJVSVNFUicsXG4gIGN5YmVyOiAnQ1lCRVIgVklTT1InLFxufTtcblxuZXhwb3J0IGNvbnN0IEJMT0NLX05BTUVTID0gW1xuICAnQkxPQ0sgMTogTkVPTiBBTExFWScsXG4gICdCTE9DSyAyOiBJUk9OV09SS1MgUk9XJyxcbiAgJ0JMT0NLIDM6IE9WRVJMT1JEIFBMQVpBJyxcbl07XG5cbi8vIFNwcml0ZSBiYXNlIHNjYWxlIGZhY3RvcnMgdG8ga2VlcCBhbGwgY2hhcmFjdGVycyBwcm9wb3J0aW9uZWQgb24gdGhlIDQ1MHg4MDAgcG9ydHJhaXQgc3RyZWV0XG4vLyBIZXJvIGJhc2UgaXMgMTI4eDI1NiAoYm9keSB+MjQ4cHgpIC0+IH4xMjRweCB0YWxsIGF0IDAuNTBcbmV4cG9ydCBjb25zdCBIRVJPX1NDQUxFID0gMC41MDtcbmV4cG9ydCBjb25zdCBQVU5LX1NDQUxFID0gMC41MDtcbmV4cG9ydCBjb25zdCBCUlVJU0VSX1NDQUxFID0gMC41NjtcbmV4cG9ydCBjb25zdCBBTUJVU0hFUl9TQ0FMRSA9IDAuNDk7XG5leHBvcnQgY29uc3QgQk9TU19TQ0FMRSA9IDAuNTQ7IC8vIEJvc3MgYmFzZSBpcyAzMjBweCB0YWxsIC0+IH4xNzNweCB0b3dlcmluZyFcblxuZXhwb3J0IGNvbnN0IFNUT1JBR0VfS0VZID0gJ29uZV9zdHJva2Vfc3RyaWtlX3NhdmVfdjEnO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBsZXQgZ2xvYmFsU2F2ZURhdGE6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIG1heENvbWJvOiAwLFxuICBsaWZldGltZUtPczogMCxcbiAgaGVhZE1vZGU6ICdub3JtYWwnLFxuICBlbmVteUZhY2VNb2RlOiAnbWl4ZWQnLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gc2V0R2xvYmFsU2F2ZURhdGEobmV4dDogU2F2ZURhdGEpOiB2b2lkIHtcbiAgZ2xvYmFsU2F2ZURhdGEgPSBuZXh0O1xufVxuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAyNjAsIDE4LCAweDExMTYyYikuc2V0U3Ryb2tlU3R5bGUoMiwgMHgwMGU1ZmYpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTI2LCBoZWlnaHQgLyAyLCAwLCAxMiwgMHhmZmI3MDMpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxvYWRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyIC0gMjYsICdMT0FESU5HIFNUUkVFVC4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ21vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzAwZTVmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodjogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gMjUyICogdjtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub25jZSgnY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICAgIGxvYWRUeHQuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3NreWxpbmUnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NreWxpbmVfZmFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfYnVpbGRpbmdzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9idWlsZGluZ3NfbWlkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfc3RyZWV0JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdHJlZXRfZmxvb3IucG5nJyk7XG5cbiAgICAvLyBTdGF0aWMgLyBiYXNlIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlcm9fYmFzZScsICdhc3NldHMvc3ByaXRlcy9oZXJvX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZXJvX2p1bXAnLCAnYXNzZXRzL3Nwcml0ZXMvaGVyb19qdW1wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lbXlfcHVua19iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X3B1bmtfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VuZW15X2JydWlzZXJfYmFzZScsICdhc3NldHMvc3ByaXRlcy9lbmVteV9icnVpc2VyX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmVteV9hbWJ1c2hlcl9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2FtYnVzaGVyX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3NzX292ZXJsb3JkX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvYm9zc19vdmVybG9yZF9iYXNlLnBuZycpO1xuXG4gICAgLy8gUHJvcCAmIHBpY2t1cCBzdGF0ZSBzaGVldHNcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ29pbF9iYXJyZWwnLCAnYXNzZXRzL3Nwcml0ZXMvb2lsX2JhcnJlbF8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3N0ZWFtX3ZlbnQnLCAnYXNzZXRzL3Nwcml0ZXMvc3RlYW1fdmVudF8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2phY2tldF91cGdyYWRlJywgJ2Fzc2V0cy9zcHJpdGVzL2phY2tldF91cGdyYWRlXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVhZHNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvaGVhZHNfc2hlZXRfNHgyLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICAvLyBDaGFyYWN0ZXIgYW5pbWF0aW9uc1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVyb193YWxrJywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm9fd2Fsa184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9fYXR0YWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm9fYXR0YWNrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwdW5rX3dhbGsnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfcHVua193YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncHVua19hdHRhY2snLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfcHVua19hdHRhY2tfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2JydWlzZXJfd2FsaycsICdhc3NldHMvc3ByaXRlcy9lbmVteV9icnVpc2VyX3dhbGtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdicnVpc2VyX2F0dGFjaycsICdhc3NldHMvc3ByaXRlcy9lbmVteV9icnVpc2VyX2F0dGFja184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYW1idXNoZXJfd2FsaycsICdhc3NldHMvc3ByaXRlcy9lbmVteV9hbWJ1c2hlcl93YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYW1idXNoZXJfYXR0YWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2FtYnVzaGVyX2F0dGFja184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYm9zc193YWxrJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvc3Nfb3ZlcmxvcmRfd2Fsa184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Jvc3NfYXR0YWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2Jvc3Nfb3ZlcmxvcmRfYXR0YWNrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9zdHJlZXQnLCAnYXNzZXRzL2F1ZGlvL2JnbV9zdHJlZXQubXAzJyk7XG4gICAgY29uc3Qgc2Z4S2V5cyA9IFtcbiAgICAgICdzZnhfcHVuY2gnLFxuICAgICAgJ3NmeF9oZWF2eScsXG4gICAgICAnc2Z4X2ZsdXJyeScsXG4gICAgICAnc2Z4X2NvdW50ZXJfa28nLFxuICAgICAgJ3NmeF90ZWxlZ3JhcGgnLFxuICAgICAgJ3NmeF9leHBsb3Npb24nLFxuICAgICAgJ3NmeF9zdGVhbScsXG4gICAgICAnc2Z4X3BpY2t1cCcsXG4gICAgICAnc2Z4X2Jvc3Nfcm9hcicsXG4gICAgICAnc2Z4X2h1cnQnLFxuICAgICAgJ3NmeF9qdW1wJyxcbiAgICAgICdzZnhfY2xpY2snLFxuICAgICAgJ3NmeF9zcGluJyxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgayBvZiBzZnhLZXlzKSB7XG4gICAgICB0aGlzLmxvYWQuYXVkaW8oaywgYGFzc2V0cy9hdWRpby8ke2t9LndhdmApO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGNyZWF0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmNyZWF0ZUFuaW1hdGlvbnMoKTtcblxuICAgIC8vIEVuc3VyZSBwaXhlbCBmb250cyBhbmQgc2F2ZSBoeWRyYXRpb24gYXJlIHJlYWR5ICh3aXRoIHNhZmUgZmFzdCBmYWxsYmFjaylcbiAgICBjb25zdCBmb250V2FpdCA9IChkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICBjb25zdCBzYXZlV2FpdCA9IGxvYWRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IFssIGxvYWRlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBQcm9taXNlLnJhY2UoW2ZvbnRXYWl0LCBuZXcgUHJvbWlzZTx2b2lkPigocikgPT4gc2V0VGltZW91dChyLCA0MDApKV0pLFxuICAgICAgc2F2ZVdhaXQsXG4gICAgXSk7XG4gICAgZ2xvYmFsU2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgQXVkaW9NYW5hZ2VyLnNldE11dGVkKGxvYWRlZC5tdXRlZCwgdGhpcyk7XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFuaW1hdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgZW5zdXJlID0gKGNmZzogUGhhc2VyLlR5cGVzLkFuaW1hdGlvbnMuQW5pbWF0aW9uKTogdm9pZCA9PiB7XG4gICAgICBpZiAoY2ZnLmtleSAmJiAhdGhpcy5hbmltcy5leGlzdHMoY2ZnLmtleSkpIHtcbiAgICAgICAgdGhpcy5hbmltcy5jcmVhdGUoY2ZnKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gSGVybyBhbmltYXRpb25zICh2ZXJpZmllZCBjbGVhbiBmcmFtZSBzdWItcmFuZ2VzKVxuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdoZXJvX3dhbGtfbG9vcCcsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2hlcm9fd2FsaycsIHsgc3RhcnQ6IDAsIGVuZDogMTEgfSksXG4gICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICB9KTtcbiAgICBlbnN1cmUoe1xuICAgICAga2V5OiAnaGVyb19zdHJpa2VfbHVuZ2UnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdoZXJvX2F0dGFjaycsIHsgZnJhbWVzOiBbMCwgMSwgMywgNCwgNl0gfSksXG4gICAgICBmcmFtZVJhdGU6IDE2LFxuICAgICAgcmVwZWF0OiAwLFxuICAgIH0pO1xuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdoZXJvX3N0cmlrZV9ob29rJyxcbiAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnaGVyb19hdHRhY2snLCB7IGZyYW1lczogWzgsIDksIDExLCAxMywgMTRdIH0pLFxuICAgICAgZnJhbWVSYXRlOiAxNixcbiAgICAgIHJlcGVhdDogMCxcbiAgICB9KTtcbiAgICBlbnN1cmUoe1xuICAgICAga2V5OiAnaGVyb19zdHJpa2VfdXBwZXJjdXQnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdoZXJvX2F0dGFjaycsIHsgZnJhbWVzOiBbMTQsIDE1LCAxNiwgMTgsIDIyXSB9KSxcbiAgICAgIGZyYW1lUmF0ZTogMTUsXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ2hlcm9fc3RyaWtlX2ZsdXJyeScsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2hlcm9fYXR0YWNrJywgeyBmcmFtZXM6IFsxLCA5LCAzLCAxMSwgMTZdIH0pLFxuICAgICAgZnJhbWVSYXRlOiAxOCxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgfSk7XG5cbiAgICAvLyBQdW5rIGFuaW1hdGlvbnNcbiAgICBlbnN1cmUoe1xuICAgICAga2V5OiAncHVua193YWxrX2xvb3AnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdwdW5rX3dhbGsnLCB7IHN0YXJ0OiAwLCBlbmQ6IDExIH0pLFxuICAgICAgZnJhbWVSYXRlOiAxMSxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgfSk7XG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ3B1bmtfd2luZHVwJyxcbiAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncHVua19hdHRhY2snLCB7IGZyYW1lczogWzQsIDUsIDYsIDddIH0pLFxuICAgICAgZnJhbWVSYXRlOiA4LFxuICAgICAgcmVwZWF0OiAwLFxuICAgIH0pO1xuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdwdW5rX2x1bmdlJyxcbiAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncHVua19hdHRhY2snLCB7IGZyYW1lczogWzksIDEwLCAxMSwgMTksIDIwXSB9KSxcbiAgICAgIGZyYW1lUmF0ZTogMTQsXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG5cbiAgICAvLyBCcnVpc2VyIGFuaW1hdGlvbnNcbiAgICBlbnN1cmUoe1xuICAgICAga2V5OiAnYnJ1aXNlcl93YWxrX2xvb3AnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdicnVpc2VyX3dhbGsnLCB7IHN0YXJ0OiAwLCBlbmQ6IDExIH0pLFxuICAgICAgZnJhbWVSYXRlOiA5LFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICB9KTtcbiAgICBlbnN1cmUoe1xuICAgICAga2V5OiAnYnJ1aXNlcl93aW5kdXAnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdicnVpc2VyX2F0dGFjaycsIHsgZnJhbWVzOiBbNSwgNiwgOCwgMTFdIH0pLFxuICAgICAgZnJhbWVSYXRlOiA3LFxuICAgICAgcmVwZWF0OiAwLFxuICAgIH0pO1xuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdicnVpc2VyX2x1bmdlJyxcbiAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYnJ1aXNlcl9hdHRhY2snLCB7IGZyYW1lczogWzE0LCAxNSwgMjIsIDI0XSB9KSxcbiAgICAgIGZyYW1lUmF0ZTogMTMsXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG5cbiAgICAvLyBBbWJ1c2hlciBhbmltYXRpb25zXG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ2FtYnVzaGVyX3dhbGtfbG9vcCcsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2FtYnVzaGVyX3dhbGsnLCB7IHN0YXJ0OiAwLCBlbmQ6IDExIH0pLFxuICAgICAgZnJhbWVSYXRlOiAxMyxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgfSk7XG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ2FtYnVzaGVyX3dpbmR1cCcsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2FtYnVzaGVyX2F0dGFjaycsIHsgZnJhbWVzOiBbMywgNCwgNSwgNl0gfSksXG4gICAgICBmcmFtZVJhdGU6IDksXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ2FtYnVzaGVyX2x1bmdlJyxcbiAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYW1idXNoZXJfYXR0YWNrJywgeyBmcmFtZXM6IFs4LCA5LCAxNywgMTldIH0pLFxuICAgICAgZnJhbWVSYXRlOiAxNSxcbiAgICAgIHJlcGVhdDogMCxcbiAgICB9KTtcblxuICAgIC8vIE92ZXJsb3JkIEJvc3MgYW5pbWF0aW9uc1xuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdib3NzX3dhbGtfbG9vcCcsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2Jvc3Nfd2FsaycsIHsgc3RhcnQ6IDAsIGVuZDogMTEgfSksXG4gICAgICBmcmFtZVJhdGU6IDgsXG4gICAgICByZXBlYXQ6IC0xLFxuICAgIH0pO1xuICAgIGVuc3VyZSh7XG4gICAgICBrZXk6ICdib3NzX3dpbmR1cCcsXG4gICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2Jvc3NfYXR0YWNrJywgeyBmcmFtZXM6IFs2LCA4LCA5LCAxMV0gfSksXG4gICAgICBmcmFtZVJhdGU6IDcsXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG4gICAgZW5zdXJlKHtcbiAgICAgIGtleTogJ2Jvc3NfbHVuZ2UnLFxuICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdib3NzX2F0dGFjaycsIHsgZnJhbWVzOiBbMTMsIDE0LCAxNiwgMjIsIDI0XSB9KSxcbiAgICAgIGZyYW1lUmF0ZTogMTMsXG4gICAgICByZXBlYXQ6IDAsXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9wdW5jaCdcbiAgfCAnc2Z4X2hlYXZ5J1xuICB8ICdzZnhfZmx1cnJ5J1xuICB8ICdzZnhfY291bnRlcl9rbydcbiAgfCAnc2Z4X3RlbGVncmFwaCdcbiAgfCAnc2Z4X2V4cGxvc2lvbidcbiAgfCAnc2Z4X3N0ZWFtJ1xuICB8ICdzZnhfcGlja3VwJ1xuICB8ICdzZnhfYm9zc19yb2FyJ1xuICB8ICdzZnhfaHVydCdcbiAgfCAnc2Z4X2p1bXAnXG4gIHwgJ3NmeF9jbGljaydcbiAgfCAnc2Z4X3NwaW4nO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzdGF0aWMgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhdGljIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhdGljIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgc3RhdGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBzdGF0aWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4sIHNjZW5lPzogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmIChzY2VuZT8uc291bmQpIHtcbiAgICAgIHNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICBjb25zdCB3ZWJTb3VuZCA9IHRoaXMuYmdtIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kO1xuICAgICAgaWYgKG11dGVkICYmIHRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbS5pc1BhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbS5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGlmICgnc2V0Vm9sdW1lJyBpbiB3ZWJTb3VuZCAmJiB0eXBlb2Ygd2ViU291bmQuc2V0Vm9sdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHdlYlNvdW5kLnNldFZvbHVtZShtdXRlZCA/IDAgOiAwLjM2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzdGF0aWMgdW5sb2NrQW5kUGxheUJnbShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG5cbiAgICBjb25zdCB3ZWJDdHggPSAoc2NlbmUuc291bmQgYXMgdW5rbm93biBhcyB7IGNvbnRleHQ/OiBBdWRpb0NvbnRleHQgfSkuY29udGV4dDtcbiAgICBpZiAod2ViQ3R4ICYmIHdlYkN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHdlYkN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9zdHJlZXQnKSkgcmV0dXJuO1xuXG4gICAgaWYgKCF0aGlzLmJnbSB8fCB0aGlzLmJnbS5tYW5hZ2VyICE9PSBzY2VuZS5zb3VuZCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20/LmRlc3Ryb3koKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICAgIHRoaXMuYmdtID0gc2NlbmUuc291bmQuYWRkKCdiZ21fc3RyZWV0Jywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMzYsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgaWYgKHRoaXMuYmdtLmlzUGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtLnJlc3VtZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHN0YXRpYyBwbGF5U2Z4KFxuICAgIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gICAga2V5OiBTZnhLZXksXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBkZXR1bmU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXIgfSxcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7XG4gICAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNjUsXG4gICAgICAgIGRldHVuZTogb3B0cz8uZGV0dW5lID8/IFBoYXNlci5NYXRoLkJldHdlZW4oLTkwLCA5MCksXG4gICAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGF1ZGlvIGNvbnRleHQgbG9jayBpc3N1ZXNcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTVE9SQUdFX0tFWSB9IGZyb20gJy4vY29uc3RhbnRzJztcbmltcG9ydCB0eXBlIHsgRW5lbXlGYWNlTW9kZSwgSGVhZE1vZGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIG1heENvbWJvOiAwLFxuICBsaWZldGltZUtPczogMCxcbiAgaGVhZE1vZGU6ICdub3JtYWwnLFxuICBlbmVteUZhY2VNb2RlOiAnbWl4ZWQnLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdmFsaWRIZWFkOiBIZWFkTW9kZSA9IG9iai5oZWFkTW9kZSA9PT0gJ2JpZycgPyAnYmlnJyA6ICdub3JtYWwnO1xuICBjb25zdCB2YWxpZEZhY2VzOiBFbmVteUZhY2VNb2RlW10gPSBbJ21peGVkJywgJ2JlYW5pZScsICdtb2hhd2snLCAnc2hhZGVzJywgJ2JydWlzZXInLCAnY3liZXInXTtcbiAgY29uc3QgZW5lbXlGYWNlTW9kZTogRW5lbXlGYWNlTW9kZSA9IHZhbGlkRmFjZXMuaW5jbHVkZXMob2JqLmVuZW15RmFjZU1vZGUgYXMgRW5lbXlGYWNlTW9kZSlcbiAgICA/IChvYmouZW5lbXlGYWNlTW9kZSBhcyBFbmVteUZhY2VNb2RlKVxuICAgIDogJ21peGVkJztcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5iZXN0U2NvcmUgYXMgbnVtYmVyKSkgOiAwLFxuICAgIG1heENvbWJvOiBOdW1iZXIuaXNGaW5pdGUob2JqLm1heENvbWJvKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLm1heENvbWJvIGFzIG51bWJlcikpIDogMCxcbiAgICBsaWZldGltZUtPczogTnVtYmVyLmlzRmluaXRlKG9iai5saWZldGltZUtPcykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5saWZldGltZUtPcyBhcyBudW1iZXIpKSA6IDAsXG4gICAgaGVhZE1vZGU6IHZhbGlkSGVhZCxcbiAgICBlbmVteUZhY2VNb2RlLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmU3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNTAwKSk7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3BmU3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICBpZiAocmF3ICE9PSBudWxsKSB7XG4gICAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmF3KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhbmQgZmFsbCBiYWNrXG4gICAgfVxuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCB0ZXh0ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAodGV4dCkge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHRleHQpKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIHNhbmRib3hlZCBpZnJhbWUgdGhyb3dzIFNlY3VyaXR5RXJyb3Igb24gbG9jYWxTdG9yYWdlXG4gIH1cblxuICBjb25zdCBtZW0gPSBtZW1vcnlTdG9yZS5nZXQoU1RPUkFHRV9LRVkpO1xuICByZXR1cm4gbWVtID8gc2FuaXRpemVTYXZlKG1lbSkgOiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKHNhdmU6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKHNhdmUpO1xuICBtZW1vcnlTdG9yZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZVxuICB9XG5cbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgcGZTdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNhdmU6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGZTdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHBmU3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NUT1JBR0VfS0VZXTogc2FuaXRpemVTYXZlKGdldFNhdmUoKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfSxcbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoR2FtZXBhZEdhbWVwbGF5KGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICBpZiAoIXdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scykgcmV0dXJuO1xuICBpZiAoIWFjdGl2ZSkge1xuICAgIHdpbmRvdy5waWxsb3dmb3J0LmdhbWVwYWQuc2V0Q29udHJvbHMobnVsbCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHdpbmRvdy5waWxsb3dmb3J0LmdhbWVwYWQuc2V0Q29udHJvbHMoe1xuICAgIGRwYWQ6ICdhcnJvd3MnLFxuICAgIGE6IHsgbGFiZWw6ICdKVU1QJywga2V5OiAnU3BhY2UnIH0sXG4gICAgYjogeyBsYWJlbDogJ1NUUklLRScsIGtleTogJ0onIH0sXG4gIH0pO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIEFNQlVTSEVSX1NDQUxFLFxuICBCTE9DS19OQU1FUyxcbiAgQkxPQ0tfV0lEVEgsXG4gIEJPU1NfU0NBTEUsXG4gIEJSVUlTRVJfU0NBTEUsXG4gIENIQVJHRV9IT0xEX1RIUkVTSE9MRCxcbiAgQ0xPU0VfUkFOR0UsXG4gIEVORU1ZX0ZBQ0VfTEFCRUxTLFxuICBFTkVNWV9GQUNFX09SREVSLFxuICBGQVJfUkFOR0UsXG4gIEZMVVJSWV9UQVBfV0lORE9XLFxuICBHQU1FX0hFSUdIVCxcbiAgR0FNRV9XSURUSCxcbiAgR1JBVklUWSxcbiAgSEVBRF9GUkFNRV9NQVAsXG4gIEhFUk9fSEVBRF9GUkFNRSxcbiAgSEVST19TQ0FMRSxcbiAgSlVNUF9WRUxPQ0lUWSxcbiAgTEFORV9ISVRfVE9MRVJBTkNFLFxuICBMQU5FX01BWF9ZLFxuICBMQU5FX01JTl9ZLFxuICBNSURfUkFOR0UsXG4gIFBMQVlFUl9NQVhfSFAsXG4gIFBMQVlFUl9TUEVFRF9YLFxuICBQTEFZRVJfU1BFRURfWSxcbiAgUFVOS19TQ0FMRSxcbiAgU1RSRUVUX0NVUkJfWSxcbiAgVE9UQUxfQkxPQ0tTLFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi4vY29uc3RhbnRzJztcbmltcG9ydCB7IHBlcnNpc3RTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2V0VG91Y2hHYW1lcGFkR2FtZXBsYXkgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7XG4gIEVuZW15QXJjaGV0eXBlLFxuICBFbmVteUZhY2VNb2RlLFxuICBIZWFkTW9kZSxcbiAgUGlja3VwVHlwZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFN0cmlrZVR5cGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGdsb2JhbFNhdmVEYXRhLCBzZXRHbG9iYWxTYXZlRGF0YSB9IGZyb20gJy4vQm9vdFNjZW5lJztcblxuaW50ZXJmYWNlIEVuZW15RW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgYXJjaGV0eXBlOiBFbmVteUFyY2hldHlwZTtcbiAgZmFjZUtleTogRXhjbHVkZTxFbmVteUZhY2VNb2RlLCAnbWl4ZWQnPjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7IC8vIGdyb3VuZCBsYW5lIFlcbiAgejogbnVtYmVyOyAvLyBoZWlnaHQgYWJvdmUgZ3JvdW5kXG4gIHZ4OiBudW1iZXI7XG4gIHZ6OiBudW1iZXI7XG4gIGZhY2luZzogbnVtYmVyOyAvLyAxID0gcmlnaHQsIC0xID0gbGVmdFxuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICBkYW1hZ2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbiAgaGVhZE9mZnNldEZyb21GZWV0OiBudW1iZXI7XG4gIGhlYWRTY2FsZU5vcm1hbDogbnVtYmVyO1xuICBzdGF0ZTogJ3dhbGsnIHwgJ3dpbmR1cCcgfCAnbHVuZ2UnIHwgJ2h1cnQnIHwgJ2tvJztcbiAgc3RhdGVUaW1lcjogbnVtYmVyO1xuICBhdHRhY2tDb29sZG93bjogbnVtYmVyO1xuICBoaXRGbGFzaFRpbWVyOiBudW1iZXI7XG4gIGFscmVhZHlIaXRQbGF5ZXJUaGlzU3dpbmc6IGJvb2xlYW47XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgc2hhZG93OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgaGVhZE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHdhcm5CYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhwQmFyQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBocEJhckZpbGw/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xufVxuXG5pbnRlcmZhY2UgQmFycmVsRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGV4cGxvZGVkOiBib29sZWFuO1xuICBmdXNlVGltZXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xufVxuXG5pbnRlcmZhY2UgVmVudEVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBwaGFzZTogJ2lkbGUnIHwgJ3dhcm5pbmcnIHwgJ2VydXB0JztcbiAgdGltZXI6IG51bWJlcjtcbiAgaGl0Q29vbGRvd246IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzdGVhbVJlY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIFBpY2t1cEVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHR5cGU6IFBpY2t1cFR5cGU7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBib2JQaGFzZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFdhdmVEZWYge1xuICBibG9jazogbnVtYmVyOyAvLyAxLi4zXG4gIGFyZW5hWDogbnVtYmVyOyAvLyBjYW1lcmEgbG9jayBsZWZ0IFhcbiAgdHJpZ2dlclg6IG51bWJlcjtcbiAgc3Bhd25zOiBBcnJheTx7IGFyY2hldHlwZTogRW5lbXlBcmNoZXR5cGU7IHNpZGU6ICdsZWZ0JyB8ICdyaWdodCc7IGxhbmVPZmZzZXQ6IG51bWJlciB9PjtcbiAgZHJvcFBpY2t1cD86IFBpY2t1cFR5cGU7XG59XG5cbmNvbnN0IFdBVkVTOiBXYXZlRGVmW10gPSBbXG4gIHtcbiAgICBibG9jazogMSxcbiAgICBhcmVuYVg6IDAsXG4gICAgdHJpZ2dlclg6IDEyMCxcbiAgICBzcGF3bnM6IFtcbiAgICAgIHsgYXJjaGV0eXBlOiAncHVuaycsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IC00MCB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdwdW5rJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogNDUgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAnYW1idXNoZXInLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiA1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ3B1bmsnLCBzaWRlOiAnbGVmdCcsIGxhbmVPZmZzZXQ6IC0yMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBibG9jazogMSxcbiAgICBhcmVuYVg6IDY4MCxcbiAgICB0cmlnZ2VyWDogODQwLFxuICAgIHNwYXduczogW1xuICAgICAgeyBhcmNoZXR5cGU6ICdwdW5rJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogLTUwIH0sXG4gICAgICB7IGFyY2hldHlwZTogJ3B1bmsnLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiA1MCB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdhbWJ1c2hlcicsIHNpZGU6ICdsZWZ0JywgbGFuZU9mZnNldDogLTE1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2JydWlzZXInLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiAxMCB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdhbWJ1c2hlcicsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IC02MCB9LFxuICAgIF0sXG4gICAgZHJvcFBpY2t1cDogJ3Bvd2VyX2phY2tldCcsXG4gIH0sXG4gIHtcbiAgICBibG9jazogMixcbiAgICBhcmVuYVg6IDEzNTAsXG4gICAgdHJpZ2dlclg6IDE1MjAsXG4gICAgc3Bhd25zOiBbXG4gICAgICB7IGFyY2hldHlwZTogJ3B1bmsnLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiAtNDUgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAnYnJ1aXNlcicsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IDMwIH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ2xlZnQnLCBsYW5lT2Zmc2V0OiAzNSB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdwdW5rJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogMCB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdhbWJ1c2hlcicsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IC01NSB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdicnVpc2VyJywgc2lkZTogJ2xlZnQnLCBsYW5lT2Zmc2V0OiAtMjUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgYmxvY2s6IDIsXG4gICAgYXJlbmFYOiAyMDIwLFxuICAgIHRyaWdnZXJYOiAyMTkwLFxuICAgIHNwYXduczogW1xuICAgICAgeyBhcmNoZXR5cGU6ICdicnVpc2VyJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogLTM1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2JydWlzZXInLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiA0NSB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdhbWJ1c2hlcicsIHNpZGU6ICdsZWZ0JywgbGFuZU9mZnNldDogLTQwIH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogMTAgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAncHVuaycsIHNpZGU6ICdsZWZ0JywgbGFuZU9mZnNldDogNDAgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAncHVuaycsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IC03MCB9LFxuICAgIF0sXG4gICAgZHJvcFBpY2t1cDogJ2ZsdXJyeV9nYXVudGxldCcsXG4gIH0sXG4gIHtcbiAgICBibG9jazogMyxcbiAgICBhcmVuYVg6IDI3MDAsXG4gICAgdHJpZ2dlclg6IDI4NzAsXG4gICAgc3Bhd25zOiBbXG4gICAgICB7IGFyY2hldHlwZTogJ3B1bmsnLCBzaWRlOiAncmlnaHQnLCBsYW5lT2Zmc2V0OiAtNDUgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAnYnJ1aXNlcicsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IDI1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogLTEwIH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ2xlZnQnLCBsYW5lT2Zmc2V0OiA0MCB9LFxuICAgICAgeyBhcmNoZXR5cGU6ICdicnVpc2VyJywgc2lkZTogJ2xlZnQnLCBsYW5lT2Zmc2V0OiAtMzAgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAncHVuaycsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IDY1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogLTY1IH0sXG4gICAgXSxcbiAgICBkcm9wUGlja3VwOiAncG93ZXJfamFja2V0JyxcbiAgfSxcbiAge1xuICAgIGJsb2NrOiAzLFxuICAgIGFyZW5hWDogMzQyMCxcbiAgICB0cmlnZ2VyWDogMzU5MCxcbiAgICBzcGF3bnM6IFtcbiAgICAgIHsgYXJjaGV0eXBlOiAnYm9zcycsIHNpZGU6ICdyaWdodCcsIGxhbmVPZmZzZXQ6IDAgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAncHVuaycsIHNpZGU6ICdsZWZ0JywgbGFuZU9mZnNldDogLTQ1IH0sXG4gICAgICB7IGFyY2hldHlwZTogJ2FtYnVzaGVyJywgc2lkZTogJ3JpZ2h0JywgbGFuZU9mZnNldDogNTUgfSxcbiAgICAgIHsgYXJjaGV0eXBlOiAnYnJ1aXNlcicsIHNpZGU6ICdsZWZ0JywgbGFuZU9mZnNldDogNDUgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIFN0cmVldFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gUGFyYWxsYXggYmFja2dyb3VuZHMgKHNjcmVlbi1maXhlZCB0aWxlU3ByaXRlcylcbiAgcHJpdmF0ZSBza3lsaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYnVpbGRpbmdzITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RyZWV0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbGFtcEdsb3dzOiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZVtdID0gW107XG5cbiAgLy8gU2NyZWVuICYgbGlmZWN5Y2xlXG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICBwcml2YXRlIGhpdFN0b3BUaW1lciA9IDA7XG4gIHByaXZhdGUgY2FtWCA9IDA7XG4gIHByaXZhdGUgY2FtTWluWCA9IDA7XG4gIHByaXZhdGUgY2FtTWF4WCA9IFdPUkxEX1dJRFRIIC0gR0FNRV9XSURUSDtcbiAgcHJpdmF0ZSBuZXh0RW50aXR5SWQgPSAxO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcbiAgcHJpdmF0ZSBzaW1BY2N1bSA9IDA7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyID0ge1xuICAgIHg6IDExMCxcbiAgICB5OiA2MjAsXG4gICAgejogMCxcbiAgICB2eDogMCxcbiAgICB2eTogMCxcbiAgICB2ejogMCxcbiAgICBmYWNpbmc6IDEsXG4gICAgaHA6IFBMQVlFUl9NQVhfSFAsXG4gICAgbWF4SHA6IFBMQVlFUl9NQVhfSFAsXG4gICAgc3RhdGU6ICdpZGxlJyBhcyAnaWRsZScgfCAnd2FsaycgfCAnanVtcCcgfCAnYXR0YWNrJyB8ICdncmFiX3NwaW4nIHwgJ2h1cnQnLFxuICAgIHN0YXRlVGltZXI6IDAsXG4gICAgYXR0YWNrRHVyYXRpb246IDAuMjUsXG4gICAgaGl0V2luZG93QWN0aXZlOiBmYWxzZSxcbiAgICBhbHJlYWR5SGl0SWRzOiBuZXcgU2V0PG51bWJlcj4oKSxcbiAgICBjdXJyZW50U3RyaWtlOiAnbHVuZ2UnIGFzIFN0cmlrZVR5cGUsXG4gICAgaW52dWxuVGltZXI6IDAsXG4gICAgZmxhc2hUaW1lcjogMCxcbiAgICBwb3dlckxldmVsOiAwLFxuICAgIGZsdXJyeUxldmVsOiAwLFxuICB9O1xuICBwcml2YXRlIHBsYXllclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcGxheWVyU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgcGxheWVySGVhZE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGNoYXJnZVJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2hhcmdlUmVhZHlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVGFwL0hvbGQgc3RyaWtlIHRyYWNraW5nXG4gIHByaXZhdGUgc3RyaWtlSGVsZCA9IGZhbHNlO1xuICBwcml2YXRlIHN0cmlrZUhvbGRUaW1lID0gMDtcbiAgcHJpdmF0ZSBjaGFyZ2VSZWxlYXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUYXBUaW1lID0gLTEwO1xuICBwcml2YXRlIHRhcENoYWluID0gMDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEp1bXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFN0cmlrZSA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkUGF1c2UgPSBmYWxzZTtcblxuICAvLyBSdW4gc3RhdHMgJiB3YXZlIHByb2dyZXNzaW9uXG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBjb21ib1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBtYXhDb21ibyA9IDA7XG4gIHByaXZhdGUgcnVuS09zID0gMDtcbiAgcHJpdmF0ZSBzYXZlZFJ1bktPcyA9IDA7XG4gIHByaXZhdGUgcnVuQ291bnRlcktPcyA9IDA7XG4gIHByaXZhdGUgY3VycmVudFdhdmVJZHggPSAwO1xuICBwcml2YXRlIHdhdmVUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3YXZlQ2xlYXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnJlbnRCbG9jayA9IDE7XG4gIHByaXZhdGUgYm9zc1NwYXduZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBib3NzRW50aXR5OiBFbmVteUVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZhY2VSb3VuZFJvYmluID0gMDtcblxuICAvLyBBY3RpdmUgd29ybGQgZW50aXRpZXNcbiAgcHJpdmF0ZSBlbmVtaWVzOiBFbmVteUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYmFycmVsczogQmFycmVsRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB2ZW50czogVmVudEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGlja3VwczogUGlja3VwRW50aXR5W10gPSBbXTtcblxuICAvLyBJbnB1dCBrZXlzXG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFVQOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIERPV046IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTEVGVDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBSSUdIVDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBKOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRVNDOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBocEZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGhwVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJsb2NrV2F2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB1cGdyYWRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbWJvVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbWJvU3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdvQXJyb3dUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJvc3NIdWRHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9zc0hwRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbXV0ZUljb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheXMgKFBhdXNlIC8gVmljdG9yeSAvIEdhbWVPdmVyKVxuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYXVzZUhlYWRCdG5MYWJlbD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhdXNlRmFjZUJ0bkxhYmVsPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF1c2VNdXRlQnRuTGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignU3RyZWV0U2NlbmUnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuU3RhdGUoKTtcbiAgICB0aGlzLmNyZWF0ZVBhcmFsbGF4QmFja2Ryb3AoKTtcbiAgICB0aGlzLmNyZWF0ZVBsYXllcigpO1xuICAgIHRoaXMuc3Bhd25TdHJlZXRQcm9wcygpO1xuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICBzZXRUb3VjaEdhbWVwYWRHYW1lcGxheSh0cnVlKTtcbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgIHNldFRvdWNoR2FtZXBhZEdhbWVwbGF5KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvd0Jhbm5lcihCTE9DS19OQU1FU1swXSwgJyMwMGU1ZmYnKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVuU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmhpdFN0b3BUaW1lciA9IDA7XG4gICAgdGhpcy5jYW1YID0gMDtcbiAgICB0aGlzLmNhbU1pblggPSAwO1xuICAgIHRoaXMuY2FtTWF4WCA9IFdPUkxEX1dJRFRIIC0gR0FNRV9XSURUSDtcbiAgICB0aGlzLm5leHRFbnRpdHlJZCA9IDE7XG4gICAgdGhpcy5zaW1BY2N1bSA9IDA7XG5cbiAgICB0aGlzLnBsYXllciA9IHtcbiAgICAgIHg6IDExMCxcbiAgICAgIHk6IDYyMCxcbiAgICAgIHo6IDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgdno6IDAsXG4gICAgICBmYWNpbmc6IDEsXG4gICAgICBocDogUExBWUVSX01BWF9IUCxcbiAgICAgIG1heEhwOiBQTEFZRVJfTUFYX0hQLFxuICAgICAgc3RhdGU6ICdpZGxlJyxcbiAgICAgIHN0YXRlVGltZXI6IDAsXG4gICAgICBhdHRhY2tEdXJhdGlvbjogMC4yNSxcbiAgICAgIGhpdFdpbmRvd0FjdGl2ZTogZmFsc2UsXG4gICAgICBhbHJlYWR5SGl0SWRzOiBuZXcgU2V0PG51bWJlcj4oKSxcbiAgICAgIGN1cnJlbnRTdHJpa2U6ICdsdW5nZScsXG4gICAgICBpbnZ1bG5UaW1lcjogMCxcbiAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICBwb3dlckxldmVsOiAwLFxuICAgICAgZmx1cnJ5TGV2ZWw6IDAsXG4gICAgfTtcblxuICAgIHRoaXMuc3RyaWtlSGVsZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RyaWtlSG9sZFRpbWUgPSAwO1xuICAgIHRoaXMuY2hhcmdlUmVsZWFzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RUYXBUaW1lID0gLTEwO1xuICAgIHRoaXMudGFwQ2hhaW4gPSAwO1xuICAgIHRoaXMucHJldkdhbWVwYWRKdW1wID0gZmFsc2U7XG4gICAgdGhpcy5wcmV2R2FtZXBhZFN0cmlrZSA9IGZhbHNlO1xuICAgIHRoaXMucHJldkdhbWVwYWRQYXVzZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5jb21ib1RpbWVyID0gMDtcbiAgICB0aGlzLm1heENvbWJvID0gMDtcbiAgICB0aGlzLnJ1bktPcyA9IDA7XG4gICAgdGhpcy5zYXZlZFJ1bktPcyA9IDA7XG4gICAgdGhpcy5ydW5Db3VudGVyS09zID0gMDtcbiAgICB0aGlzLmN1cnJlbnRXYXZlSWR4ID0gMDtcbiAgICB0aGlzLndhdmVUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLndhdmVDbGVhcmVkID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50QmxvY2sgPSAxO1xuICAgIHRoaXMuYm9zc1NwYXduZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJvc3NFbnRpdHkgPSBudWxsO1xuICAgIHRoaXMuZmFjZVJvdW5kUm9iaW4gPSAwO1xuXG4gICAgdGhpcy5lbmVtaWVzID0gW107XG4gICAgdGhpcy5iYXJyZWxzID0gW107XG4gICAgdGhpcy52ZW50cyA9IFtdO1xuICAgIHRoaXMucGlja3VwcyA9IFtdO1xuICAgIHRoaXMubGFtcEdsb3dzID0gW107XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcmFsbGF4QmFja2Ryb3AoKTogdm9pZCB7XG4gICAgdGhpcy5za3lsaW5lID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIEdBTUVfV0lEVEgsIDQ3MCwgJ2JnX3NreWxpbmUnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjQ1LCAwLjQ1KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgdGhpcy5idWlsZGluZ3MgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgU1RSRUVUX0NVUkJfWSArIDgsIEdBTUVfV0lEVEgsIDQzMCwgJ2JnX2J1aWxkaW5ncycpXG4gICAgICAuc2V0T3JpZ2luKDAsIDEpXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuNDIsIDAuNDIpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLnN0cmVldCA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCBTVFJFRVRfQ1VSQl9ZIC0gMiwgR0FNRV9XSURUSCwgR0FNRV9IRUlHSFQgLSBTVFJFRVRfQ1VSQl9ZICsgMiwgJ2JnX3N0cmVldCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuMzQsIDAuMzQpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBTdHJlZXRsYW1wIGZsb29yIGxpZ2h0IHBvb2xzIGFsb25nIHdvcmxkIFhcbiAgICBmb3IgKGxldCB3eCA9IDE0MDsgd3ggPCBXT1JMRF9XSURUSDsgd3ggKz0gMzEwKSB7XG4gICAgICBjb25zdCBnbG93ID0gdGhpcy5hZGRcbiAgICAgICAgLmVsbGlwc2Uod3gsIDUxMiwgMTMwLCA0MiwgMHhmZmFhMzMsIDAuMTQpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICB0aGlzLmxhbXBHbG93cy5wdXNoKGdsb3cpO1xuICAgIH1cblxuICAgIC8vIEJsb2NrIG5lb24gc2lnbiBtYXJrZXJzIG9uIGN1cmJcbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IFRPVEFMX0JMT0NLUzsgYisrKSB7XG4gICAgICBjb25zdCBzaWduWCA9IGIgKiBCTE9DS19XSURUSCArIDkwO1xuICAgICAgY29uc3Qgc2lnbkNvbG9yID0gYiA9PT0gMCA/ICcjMDBlNWZmJyA6IGIgPT09IDEgPyAnI2ZmYjcwMycgOiAnI2ZmM2I1Yyc7XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChzaWduWCwgNDI2LCBgQkxLICR7YiArIDF9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBjb2xvcjogc2lnbkNvbG9yLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYTBjMTgnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogNCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIEdBTUVfSEVJR0hUKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxheWVyKCk6IHZvaWQge1xuICAgIHRoaXMucGxheWVyU2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC5lbGxpcHNlKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIDQ4LCAxNSwgMHgwMDAwMDAsIDAuNTUpXG4gICAgICAuc2V0RGVwdGgodGhpcy5wbGF5ZXIueSAtIDEpO1xuXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55LCAnaGVyb19iYXNlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKEhFUk9fU0NBTEUpXG4gICAgICAuc2V0RGVwdGgodGhpcy5wbGF5ZXIueSk7XG5cbiAgICB0aGlzLnBsYXllckhlYWRPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDk2LCAnaGVhZHNfc2hlZXQnLCBIRVJPX0hFQURfRlJBTUUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgIC5zZXREZXB0aCh0aGlzLnBsYXllci55ICsgMSk7XG4gICAgdGhpcy5zeW5jUGxheWVySGVhZEFwcGVhcmFuY2UoKTtcblxuICAgIHRoaXMuY2hhcmdlUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgodGhpcy5wbGF5ZXIueSArIDIpO1xuICAgIHRoaXMuY2hhcmdlUmVhZHlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSAxNDAsICcyWCBSRUFEWSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjcwMycsXG4gICAgICAgIHN0cm9rZTogJyMwOTBhMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCg5MDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BsYXllckhlYWRBcHBlYXJhbmNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQmlnID0gZ2xvYmFsU2F2ZURhdGEuaGVhZE1vZGUgPT09ICdiaWcnO1xuICAgIHRoaXMucGxheWVySGVhZE92ZXJsYXkuc2V0VmlzaWJsZShpc0JpZyk7XG4gICAgdGhpcy5wbGF5ZXJIZWFkT3ZlcmxheS5zZXRTY2FsZShpc0JpZyA/IDAuMjEgOiAwLjEyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdHJlZXRQcm9wcygpOiB2b2lkIHtcbiAgICAvLyBFeHBsb2RpbmcgT2lsIEJhcnJlbHMgYWNyb3NzIHRoZSAzIGJsb2Nrc1xuICAgIGNvbnN0IGJhcnJlbFBvc2l0aW9ucyA9IFtcbiAgICAgIHsgeDogMzQwLCB5OiA1NTAgfSxcbiAgICAgIHsgeDogOTYwLCB5OiA2NzUgfSxcbiAgICAgIHsgeDogMTU4MCwgeTogNTQwIH0sXG4gICAgICB7IHg6IDE3MzAsIHk6IDY5MCB9LFxuICAgICAgeyB4OiAyMjkwLCB5OiA1OTAgfSxcbiAgICAgIHsgeDogMjk0MCwgeTogNTQ1IH0sXG4gICAgICB7IHg6IDMwNjAsIHk6IDcwMCB9LFxuICAgICAgeyB4OiAzNjEwLCB5OiA1MzUgfSxcbiAgICAgIHsgeDogMzc4MCwgeTogNzA1IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGJwIG9mIGJhcnJlbFBvc2l0aW9ucykge1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZShicC54LCBicC55LCA0NCwgMTQsIDB4MDAwMDAwLCAwLjUpLnNldERlcHRoKGJwLnkgLSAxKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoYnAueCwgYnAueSwgJ29pbF9iYXJyZWwnLCAwKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aChicC55KTtcbiAgICAgIHRoaXMuYmFycmVscy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICAgIHg6IGJwLngsXG4gICAgICAgIHk6IGJwLnksXG4gICAgICAgIGV4cGxvZGVkOiBmYWxzZSxcbiAgICAgICAgZnVzZVRpbWVyOiAwLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNoYWRvdyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN0ZWFtIFZlbnRzIGFsb25nIHRoZSB1cHBlciByb2FkIGVkZ2VcbiAgICBjb25zdCB2ZW50UG9zaXRpb25zID0gW1xuICAgICAgeyB4OiAyNDUsIHk6IDUwNSB9LFxuICAgICAgeyB4OiAxMDMwLCB5OiA1MDAgfSxcbiAgICAgIHsgeDogMTY0MCwgeTogNTA1IH0sXG4gICAgICB7IHg6IDIzNTAsIHk6IDUwMCB9LFxuICAgICAgeyB4OiAyOTgwLCB5OiA1MDUgfSxcbiAgICAgIHsgeDogMzY4MCwgeTogNTAwIH0sXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHZlbnRQb3NpdGlvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHZwID0gdmVudFBvc2l0aW9uc1tpXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUodnAueCwgdnAueSwgJ3N0ZWFtX3ZlbnQnLCAwKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC4yNSlcbiAgICAgICAgLnNldERlcHRoKHZwLnkgLSA0KTtcbiAgICAgIGNvbnN0IHN0ZWFtUmVjdCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgodnAueSArIDMpO1xuICAgICAgdGhpcy52ZW50cy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICAgIHg6IHZwLngsXG4gICAgICAgIHk6IHZwLnksXG4gICAgICAgIHBoYXNlOiAnaWRsZScsXG4gICAgICAgIHRpbWVyOiAxLjUgKyAoaSAlIDMpICogMS4xLFxuICAgICAgICBoaXRDb29sZG93bjogMCxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzdGVhbVJlY3QsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg5NTAwKTtcblxuICAgIC8vIFRvcCBIVUQgYmFja2luZyBwbGF0ZVxuICAgIGNvbnN0IGh1ZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBodWRCZy5maWxsU3R5bGUoMHgwOTBiMTYsIDAuODgpO1xuICAgIGh1ZEJnLmxpbmVTdHlsZSgyLCAweDJhMzM1NiwgMC45NSk7XG4gICAgaHVkQmcuZmlsbFJvdW5kZWRSZWN0KDEwLCAxMCwgR0FNRV9XSURUSCAtIDIwLCA4MiwgNik7XG4gICAgaHVkQmcuc3Ryb2tlUm91bmRlZFJlY3QoMTAsIDEwLCBHQU1FX1dJRFRIIC0gMjAsIDgyLCA2KTtcblxuICAgIC8vIEhQIExhYmVsICYgQmFyICh0b3AtbGVmdClcbiAgICBjb25zdCBoZXJvTGJsID0gdGhpcy5hZGQudGV4dCgyMiwgMTcsICdDWUJFUiBCUkFXTEVSJywge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgIH0pO1xuXG4gICAgY29uc3QgaHBCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgyMiwgMzcsIDE3OCwgMTcsIDB4MWUyMjM4KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgaHBCYXJCZy5zZXRTdHJva2VTdHlsZSgyLCAweDAwZTVmZiwgMC44NSk7XG4gICAgdGhpcy5ocEZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMjQsIDM5LCAxNzQsIDEzLCAweDAwZTVmZikuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuaHBUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDExMSwgNDUsIGAke1BMQVlFUl9NQVhfSFB9LyR7UExBWUVSX01BWF9IUH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVwZ3JhZGVUZXh0ID0gdGhpcy5hZGQudGV4dCgyMiwgNjEsICdQV1IgTFYuMCBcdTIwMjIgRkxSIExWLjAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzhlY2FlNicsXG4gICAgfSk7XG5cbiAgICAvLyBTY29yZSAmIEJsb2NrL1dhdmUgKHRvcC1yaWdodCwgbGVmdCBvZiBwYXVzZS9tdXRlIGJ1dHRvbnMpXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzU4LCAxOCwgJ1NDT1JFIDAwMDAwMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy5ibG9ja1dhdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDM1OCwgNDIsICdCTEsgMS8zIFx1MjAyMiBXViAxLzYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgLy8gUGF1c2UgQnV0dG9uICh0b3AtcmlnaHQpXG4gICAgY29uc3QgcGF1c2VCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDQxOCwgMzAsIDMyLCAyOCwgMHgxOTIyNDIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgwMGU1ZmYpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IHBhdXNlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQxOCwgMzAsICdJSScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcGF1c2VCZy5vbigncG9pbnRlcmRvd24nLCAoXG4gICAgICBfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsXG4gICAgICBfbHg6IG51bWJlcixcbiAgICAgIF9seTogbnVtYmVyLFxuICAgICAgZXZlbnQ6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEsXG4gICAgKSA9PiB7XG4gICAgICBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snKTtcbiAgICAgIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgQnV0dG9uIChiZWxvdyBwYXVzZSlcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSg0MTgsIDY1LCAzMiwgMjYsIDB4MTkyMjQyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZiNzAzKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVJY29uVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg0MTgsIDY1LCBnbG9iYWxTYXZlRGF0YS5tdXRlZCA/ICdYJyA6ICdcdTI2NkEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGdsb2JhbFNhdmVEYXRhLm11dGVkID8gJyNmZjZiNmInIDogJyNmZmI3MDMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBtdXRlQmcub24oJ3BvaW50ZXJkb3duJywgKFxuICAgICAgX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLFxuICAgICAgX2x4OiBudW1iZXIsXG4gICAgICBfbHk6IG51bWJlcixcbiAgICAgIGV2ZW50OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhLFxuICAgICkgPT4ge1xuICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIC8vIENvbWJvIENvdW50ZXIgKHRvcC1sZWZ0IGJlbG93IEhVRCBiYXIpXG4gICAgdGhpcy5jb21ib1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMjAsIDk4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY29tYm9TdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDIwLCAxMjIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDBlNWZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBCb3NzIEhQIEJhciAodG9wLWNlbnRlciBiZWxvdyBIVUQgYmFyKVxuICAgIHRoaXMuYm9zc0h1ZEdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKEdBTUVfV0lEVEggLyAyLCAxMTQpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGJvc3NCZ1BsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMjkwLCAzMiwgMHgxNjA5MTIsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmM2I1Yyk7XG4gICAgY29uc3QgYm9zc05hbWUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTgsICdBUk1PUkVEIE9WRVJMT1JEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmM2I1YycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGJvc3NCYXJCYWNrID0gdGhpcy5hZGQucmVjdGFuZ2xlKC0xMjUsIDYsIDI1MCwgMTAsIDB4MmIwZTE4KS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmJvc3NIcEZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoLTEyNSwgNiwgMjUwLCAxMCwgMHhmZjNiNWMpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuYm9zc0h1ZEdyb3VwLmFkZChbYm9zc0JnUGxhdGUsIGJvc3NOYW1lLCBib3NzQmFyQmFjaywgdGhpcy5ib3NzSHBGaWxsXSk7XG5cbiAgICAvLyBHTyAtPiBpbmRpY2F0b3IgKG1pZC1yaWdodClcbiAgICB0aGlzLmdvQXJyb3dUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KEdBTUVfV0lEVEggLSAyNCwgMjQwLCAnR08gPj4+Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3RhZ2UgQmFubmVyXG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KEdBTUVfV0lEVEggLyAyLCAyMjAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzAwZTVmZicsXG4gICAgICAgIHN0cm9rZTogJyMwOTBhMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICBodWRCZyxcbiAgICAgIGhlcm9MYmwsXG4gICAgICBocEJhckJnLFxuICAgICAgdGhpcy5ocEZpbGwsXG4gICAgICB0aGlzLmhwVGV4dCxcbiAgICAgIHRoaXMudXBncmFkZVRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuYmxvY2tXYXZlVGV4dCxcbiAgICAgIHBhdXNlQmcsXG4gICAgICBwYXVzZVR4dCxcbiAgICAgIG11dGVCZyxcbiAgICAgIHRoaXMubXV0ZUljb25UZXh0LFxuICAgICAgdGhpcy5jb21ib1RleHQsXG4gICAgICB0aGlzLmNvbWJvU3ViVGV4dCxcbiAgICAgIHRoaXMuYm9zc0h1ZEdyb3VwLFxuICAgICAgdGhpcy5nb0Fycm93VGV4dCxcbiAgICAgIHRoaXMuYmFubmVyVGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMDAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQhO1xuICAgIHRoaXMua2V5cyA9IHtcbiAgICAgIFc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICBBOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgUzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgIEQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICBVUDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICBET1dOOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgTEVGVDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZUKSxcbiAgICAgIFJJR0hUOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgIFNQQUNFOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIEo6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuSiksXG4gICAgICBaOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlopLFxuICAgICAgRVNDOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVTQyksXG4gICAgICBQOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlApLFxuICAgIH07XG5cbiAgICB0aGlzLmtleXMuU1BBQ0Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICBBdWRpb01hbmFnZXIudW5sb2NrQW5kUGxheUJnbSh0aGlzKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHRoaXMudHJ5SnVtcCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgb25TdHJpa2VEb3duID0gKCkgPT4ge1xuICAgICAgQXVkaW9NYW5hZ2VyLnVubG9ja0FuZFBsYXlCZ20odGhpcyk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmhhbmRsZVN0cmlrZVByZXNzKCk7XG4gICAgfTtcbiAgICBjb25zdCBvblN0cmlrZVVwID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnN0cmlrZUhlbGQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdHJpa2VIb2xkVGltZSA9IDA7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuaGFuZGxlU3RyaWtlUmVsZWFzZSgpO1xuICAgIH07XG5cbiAgICB0aGlzLmtleXMuSi5vbignZG93bicsIG9uU3RyaWtlRG93bik7XG4gICAgdGhpcy5rZXlzLkoub24oJ3VwJywgb25TdHJpa2VVcCk7XG4gICAgdGhpcy5rZXlzLloub24oJ2Rvd24nLCBvblN0cmlrZURvd24pO1xuICAgIHRoaXMua2V5cy5aLm9uKCd1cCcsIG9uU3RyaWtlVXApO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIEF1ZGlvTWFuYWdlci51bmxvY2tBbmRQbGF5QmdtKHRoaXMpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgLy8gSWdub3JlIHRvcC1yaWdodCBIVUQgYnV0dG9uIHpvbmVcbiAgICAgIGlmIChwb2ludGVyLnggPiAzODAgJiYgcG9pbnRlci55IDwgOTIpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlU3RyaWtlUHJlc3MoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU3RyaWtlUmVsZWFzZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdHJpa2VIZWxkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3RyaWtlSG9sZFRpbWUgPSAwO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5rZXlzLkVTQy5vbignZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgfHwgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMua2V5cy5QLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlblN0YXRlID09PSAncGF1c2VkJykge1xuICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyeUp1bXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGxheWVyLnogPD0gMSAmJiB0aGlzLnBsYXllci5zdGF0ZSAhPT0gJ2dyYWJfc3BpbicgJiYgdGhpcy5wbGF5ZXIuc3RhdGUgIT09ICdodXJ0Jykge1xuICAgICAgdGhpcy5wbGF5ZXIudnogPSBKVU1QX1ZFTE9DSVRZO1xuICAgICAgdGhpcy5wbGF5ZXIuc3RhdGUgPSAnanVtcCc7XG4gICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2p1bXAnLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25EdXN0UHVmZih0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55LCA2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0cmlrZVByZXNzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0cmlrZUhlbGQpIHJldHVybjtcbiAgICB0aGlzLnN0cmlrZUhlbGQgPSB0cnVlO1xuICAgIHRoaXMuc3RyaWtlSG9sZFRpbWUgPSAwO1xuICAgIHRoaXMuY2hhcmdlUmVsZWFzZWQgPSBmYWxzZTtcblxuICAgIGNvbnN0IG5vd1NlYyA9IHRoaXMudGltZS5ub3cgLyAxMDAwO1xuICAgIGNvbnN0IHRhcFdpbmRvdyA9IEZMVVJSWV9UQVBfV0lORE9XICsgdGhpcy5wbGF5ZXIuZmx1cnJ5TGV2ZWwgKiAwLjA4O1xuICAgIGlmIChub3dTZWMgLSB0aGlzLmxhc3RUYXBUaW1lIDw9IHRhcFdpbmRvdykge1xuICAgICAgdGhpcy50YXBDaGFpbisrO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcENoYWluID0gMTtcbiAgICB9XG4gICAgdGhpcy5sYXN0VGFwVGltZSA9IG5vd1NlYztcblxuICAgIC8vIEltbWVkaWF0ZSB0YXAgc3RyaWtlIVxuICAgIGlmICh0aGlzLnBsYXllci56ID4gMTApIHtcbiAgICAgIHRoaXMuZXhlY3V0ZVN0cmlrZSgnYWlyX2tpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtYXhGbHVycnkgPSA1ICsgdGhpcy5wbGF5ZXIuZmx1cnJ5TGV2ZWwgKiAzO1xuICAgIGlmICh0aGlzLnRhcENoYWluID49IDMgJiYgdGhpcy50YXBDaGFpbiA8PSBtYXhGbHVycnkpIHtcbiAgICAgIHRoaXMuZXhlY3V0ZVN0cmlrZSgnZmx1cnJ5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGlzdGFuY2UtYmFzZWQgc3RyaWtlIHRvIG5lYXJlc3QgZW5lbXlcbiAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdEVuZW15SW5MYW5lKEZBUl9SQU5HRSk7XG4gICAgaWYgKG5lYXJlc3QpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhuZWFyZXN0LnggLSB0aGlzLnBsYXllci54KTtcbiAgICAgIGlmIChuZWFyZXN0LnggIT09IHRoaXMucGxheWVyLngpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXIuZmFjaW5nID0gbmVhcmVzdC54ID4gdGhpcy5wbGF5ZXIueCA/IDEgOiAtMTtcbiAgICAgIH1cbiAgICAgIGlmIChkaXN0IDw9IENMT1NFX1JBTkdFKSB7XG4gICAgICAgIHRoaXMuZXhlY3V0ZVN0cmlrZSgndXBwZXJjdXQnKTtcbiAgICAgIH0gZWxzZSBpZiAoZGlzdCA8PSBNSURfUkFOR0UpIHtcbiAgICAgICAgdGhpcy5leGVjdXRlU3RyaWtlKCdob29rJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmV4ZWN1dGVTdHJpa2UoJ2x1bmdlJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXhlY3V0ZVN0cmlrZSgnbHVuZ2UnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0cmlrZVJlbGVhc2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0cmlrZUhlbGQpIHJldHVybjtcbiAgICBjb25zdCBoZWxkRm9yID0gdGhpcy5zdHJpa2VIb2xkVGltZTtcbiAgICB0aGlzLnN0cmlrZUhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmlrZUhvbGRUaW1lID0gMDtcbiAgICB0aGlzLmNoYXJnZVJlYWR5VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNoYXJnZVJpbmcuY2xlYXIoKTtcblxuICAgIGlmIChoZWxkRm9yID49IENIQVJHRV9IT0xEX1RIUkVTSE9MRCAmJiAhdGhpcy5jaGFyZ2VSZWxlYXNlZCAmJiB0aGlzLnBsYXllci5zdGF0ZSAhPT0gJ2h1cnQnKSB7XG4gICAgICB0aGlzLmNoYXJnZVJlbGVhc2VkID0gdHJ1ZTtcbiAgICAgIC8vIENoZWNrIGlmIGFuIGVuZW15IGlzIHdpdGhpbiBncmFiIGRpc3RhbmNlIC0+IEhlbGljb3B0ZXIgR3JhYiFcbiAgICAgIGNvbnN0IGdyYWJUYXJnZXQgPSB0aGlzLmZpbmROZWFyZXN0RW5lbXlJbkxhbmUoNjgpO1xuICAgICAgaWYgKGdyYWJUYXJnZXQgJiYgZ3JhYlRhcmdldC5hcmNoZXR5cGUgIT09ICdib3NzJykge1xuICAgICAgICB0aGlzLmV4ZWN1dGVIZWxpY29wdGVyR3JhYihncmFiVGFyZ2V0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZXhlY3V0ZVN0cmlrZSgnY2hhcmdlJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleGVjdXRlU3RyaWtlKGtpbmQ6IFN0cmlrZVR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wbGF5ZXIuc3RhdGUgPT09ICdodXJ0JyB8fCB0aGlzLnBsYXllci5zdGF0ZSA9PT0gJ2dyYWJfc3BpbicpIHJldHVybjtcblxuICAgIGNvbnN0IHNwZWVkQm9udXMgPSAxICsgdGhpcy5wbGF5ZXIuZmx1cnJ5TGV2ZWwgKiAwLjE0O1xuICAgIHRoaXMucGxheWVyLmN1cnJlbnRTdHJpa2UgPSBraW5kO1xuICAgIHRoaXMucGxheWVyLnN0YXRlID0gJ2F0dGFjayc7XG4gICAgdGhpcy5wbGF5ZXIuYWxyZWFkeUhpdElkcy5jbGVhcigpO1xuICAgIHRoaXMucGxheWVyLmhpdFdpbmRvd0FjdGl2ZSA9IHRydWU7XG5cbiAgICBpZiAoa2luZCA9PT0gJ2Fpcl9raWNrJykge1xuICAgICAgdGhpcy5wbGF5ZXIuYXR0YWNrRHVyYXRpb24gPSAwLjI4O1xuICAgICAgdGhpcy5wbGF5ZXIuc3RhdGVUaW1lciA9IDAuMjg7XG4gICAgICB0aGlzLnBsYXllci52eCA9IHRoaXMucGxheWVyLmZhY2luZyAqIDE3MDtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRleHR1cmUoJ2hlcm9fanVtcCcpO1xuICAgICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9wdW5jaCcpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2ZsdXJyeScpIHtcbiAgICAgIGNvbnN0IGR1ciA9IDAuMTYgLyBzcGVlZEJvbnVzO1xuICAgICAgdGhpcy5wbGF5ZXIuYXR0YWNrRHVyYXRpb24gPSBkdXI7XG4gICAgICB0aGlzLnBsYXllci5zdGF0ZVRpbWVyID0gZHVyO1xuICAgICAgdGhpcy5wbGF5ZXIudnggPSB0aGlzLnBsYXllci5mYWNpbmcgKiA4MDtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnBsYXkoJ2hlcm9fc3RyaWtlX2ZsdXJyeScsIHRydWUpO1xuICAgICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9mbHVycnknLCB7IHJhdGU6IDEuMDUgKyAodGhpcy50YXBDaGFpbiAlIDQpICogMC4wNiB9KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMucGxheWVyLngsXG4gICAgICAgIHRoaXMucGxheWVyLnkgLSAxMjQsXG4gICAgICAgIGBGTFVSUlkgeCR7dGhpcy50YXBDaGFpbn0hYCxcbiAgICAgICAgJyMwMGU1ZmYnLFxuICAgICAgICAnMTBweCcsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3VwcGVyY3V0Jykge1xuICAgICAgY29uc3QgZHVyID0gMC4zMCAvIHNwZWVkQm9udXM7XG4gICAgICB0aGlzLnBsYXllci5hdHRhY2tEdXJhdGlvbiA9IGR1cjtcbiAgICAgIHRoaXMucGxheWVyLnN0YXRlVGltZXIgPSBkdXI7XG4gICAgICB0aGlzLnBsYXllci52eCA9IHRoaXMucGxheWVyLmZhY2luZyAqIDUwO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnaGVyb19zdHJpa2VfdXBwZXJjdXQnLCB0cnVlKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfaGVhdnknKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdob29rJykge1xuICAgICAgY29uc3QgZHVyID0gMC4yNiAvIHNwZWVkQm9udXM7XG4gICAgICB0aGlzLnBsYXllci5hdHRhY2tEdXJhdGlvbiA9IGR1cjtcbiAgICAgIHRoaXMucGxheWVyLnN0YXRlVGltZXIgPSBkdXI7XG4gICAgICB0aGlzLnBsYXllci52eCA9IHRoaXMucGxheWVyLmZhY2luZyAqIDEyMDtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnBsYXkoJ2hlcm9fc3RyaWtlX2hvb2snLCB0cnVlKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcHVuY2gnKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdjaGFyZ2UnKSB7XG4gICAgICB0aGlzLnBsYXllci5hdHRhY2tEdXJhdGlvbiA9IDAuMzQ7XG4gICAgICB0aGlzLnBsYXllci5zdGF0ZVRpbWVyID0gMC4zNDtcbiAgICAgIHRoaXMucGxheWVyLnZ4ID0gdGhpcy5wbGF5ZXIuZmFjaW5nICogMzYwO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnaGVyb19zdHJpa2VfbHVuZ2UnLCB0cnVlKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfaGVhdnknLCB7IHZvbHVtZTogMC44NSwgZGV0dW5lOiAtMTUwIH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55IC0gMTM0LCAnMlggQ0hBUkdFIScsICcjZmZiNzAzJywgJzEycHgnKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5wbGF5ZXIueCArIHRoaXMucGxheWVyLmZhY2luZyAqIDI2LCB0aGlzLnBsYXllci55IC0gNjgsIDB4ZmZiNzAzLCAxMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEx1bmdlXG4gICAgICBjb25zdCBkdXIgPSAwLjI2IC8gc3BlZWRCb251cztcbiAgICAgIHRoaXMucGxheWVyLmF0dGFja0R1cmF0aW9uID0gZHVyO1xuICAgICAgdGhpcy5wbGF5ZXIuc3RhdGVUaW1lciA9IGR1cjtcbiAgICAgIHRoaXMucGxheWVyLnZ4ID0gdGhpcy5wbGF5ZXIuZmFjaW5nICogMjcwO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnaGVyb19zdHJpa2VfbHVuZ2UnLCB0cnVlKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcHVuY2gnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVIZWxpY29wdGVyR3JhYih0YXJnZXQ6IEVuZW15RW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5wbGF5ZXIuY3VycmVudFN0cmlrZSA9ICdncmFiX3NwaW4nO1xuICAgIHRoaXMucGxheWVyLnN0YXRlID0gJ2dyYWJfc3Bpbic7XG4gICAgdGhpcy5wbGF5ZXIuc3RhdGVUaW1lciA9IDAuNDQ7XG4gICAgdGhpcy5wbGF5ZXIuaW52dWxuVGltZXIgPSAwLjU7XG4gICAgdGhpcy5wbGF5ZXIuYWxyZWFkeUhpdElkcy5jbGVhcigpO1xuICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3BpbicsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55IC0gMTM2LCAnSEVMSUNPUFRFUiBHUkFCIDJYIScsICcjMDBlNWZmJywgJzExcHgnKTtcblxuICAgIGNvbnN0IGRtZ011bHQgPSAxICsgdGhpcy5wbGF5ZXIucG93ZXJMZXZlbCAqIDAuMzU7XG4gICAgY29uc3QgZ3JhYkRtZyA9IE1hdGgucm91bmQoNDYgKiBkbWdNdWx0KTtcblxuICAgIC8vIFB1bGwgcHJpbWFyeSB0YXJnZXQgaW4gYW5kIHNtYXNoIGV2ZXJ5b25lIG5lYXJieVxuICAgIHRhcmdldC54ID0gdGhpcy5wbGF5ZXIueCArIHRoaXMucGxheWVyLmZhY2luZyAqIDI2O1xuICAgIHRhcmdldC55ID0gdGhpcy5wbGF5ZXIueTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgWy4uLnRoaXMuZW5lbWllc10pIHtcbiAgICAgIGlmIChlLnN0YXRlID09PSAna28nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5hYnMoZS54IC0gdGhpcy5wbGF5ZXIueCk7XG4gICAgICBjb25zdCBkeSA9IE1hdGguYWJzKGUueSAtIHRoaXMucGxheWVyLnkpO1xuICAgICAgaWYgKGR4IDw9IDkyICYmIGR5IDw9IDU1KSB7XG4gICAgICAgIGNvbnN0IGRpciA9IGUueCA+PSB0aGlzLnBsYXllci54ID8gMSA6IC0xO1xuICAgICAgICB0aGlzLmFwcGx5RGFtYWdlVG9FbmVteShlLCBncmFiRG1nLCBkaXIgKiAzMjAsIDIyMCwgJ0hFTElDT1BURVIgMlghJyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMTEpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdEVuZW15SW5MYW5lKG1heERpc3RYOiBudW1iZXIpOiBFbmVteUVudGl0eSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBFbmVteUVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgIGlmIChlLnN0YXRlID09PSAna28nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoZS55IC0gdGhpcy5wbGF5ZXIueSk7XG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKGUueCAtIHRoaXMucGxheWVyLngpO1xuICAgICAgaWYgKGR5IDw9IExBTkVfSElUX1RPTEVSQU5DRSAmJiBkeCA8PSBtYXhEaXN0WCAmJiBkeCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZHg7XG4gICAgICAgIGJlc3QgPSBlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBIaXQtc3RvcCBmcmVlemUgZnJhbWVzIGZvciBjcmlzcCBjb21iYXQgaW1wYWN0IVxuICAgIGlmICh0aGlzLmhpdFN0b3BUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGl0U3RvcFRpbWVyIC09IGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIHRoaXMudXBkYXRlUGxheWVyKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVdhdmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUVuZW1pZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlQmFycmVscyhkdCk7XG4gICAgdGhpcy51cGRhdGVWZW50cyhkdCk7XG4gICAgdGhpcy51cGRhdGVQaWNrdXBzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUFuZFBhcmFsbGF4KGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNvbWJvQW5kSHVkKGR0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QganVtcERvd24gPSBCb29sZWFuKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IHN0cmlrZURvd24gPSBCb29sZWFuKGdwLmJ1dHRvbnNbMl0/LnByZXNzZWQgfHwgZ3AuYnV0dG9uc1sxXT8ucHJlc3NlZCk7XG4gICAgY29uc3QgcGF1c2VEb3duID0gQm9vbGVhbihncC5idXR0b25zWzldPy5wcmVzc2VkKTtcblxuICAgIGlmIChqdW1wRG93biAmJiAhdGhpcy5wcmV2R2FtZXBhZEp1bXApIHRoaXMudHJ5SnVtcCgpO1xuICAgIGlmIChzdHJpa2VEb3duICYmICF0aGlzLnByZXZHYW1lcGFkU3RyaWtlKSB0aGlzLmhhbmRsZVN0cmlrZVByZXNzKCk7XG4gICAgaWYgKCFzdHJpa2VEb3duICYmIHRoaXMucHJldkdhbWVwYWRTdHJpa2UpIHRoaXMuaGFuZGxlU3RyaWtlUmVsZWFzZSgpO1xuICAgIGlmIChwYXVzZURvd24gJiYgIXRoaXMucHJldkdhbWVwYWRQYXVzZSkgdGhpcy50b2dnbGVQYXVzZSgpO1xuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEp1bXAgPSBqdW1wRG93bjtcbiAgICB0aGlzLnByZXZHYW1lcGFkU3RyaWtlID0gc3RyaWtlRG93bjtcbiAgICB0aGlzLnByZXZHYW1lcGFkUGF1c2UgPSBwYXVzZURvd247XG4gIH1cblxuICBwcml2YXRlIGdldE1vdmVBeGVzKCk6IHsgbXg6IG51bWJlcjsgbXk6IG51bWJlciB9IHtcbiAgICBsZXQgbXggPSAwO1xuICAgIGxldCBteSA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy5BLmlzRG93biB8fCB0aGlzLmtleXMuTEVGVC5pc0Rvd24pIG14IC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5ELmlzRG93biB8fCB0aGlzLmtleXMuUklHSFQuaXNEb3duKSBteCArPSAxO1xuICAgIGlmICh0aGlzLmtleXMuVy5pc0Rvd24gfHwgdGhpcy5rZXlzLlVQLmlzRG93bikgbXkgLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzLlMuaXNEb3duIHx8IHRoaXMua2V5cy5ET1dOLmlzRG93bikgbXkgKz0gMTtcblxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgIGlmIChncCkge1xuICAgICAgY29uc3QgYXggPSBncC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBheSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjI1KSBteCA9IE1hdGguc2lnbihheCk7XG4gICAgICBpZiAoTWF0aC5hYnMoYXkpID4gMC4yNSkgbXkgPSBNYXRoLnNpZ24oYXkpO1xuICAgICAgaWYgKGdwLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBteCA9IC0xO1xuICAgICAgaWYgKGdwLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSBteCA9IDE7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1sxMl0/LnByZXNzZWQpIG15ID0gLTE7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1sxM10/LnByZXNzZWQpIG15ID0gMTtcbiAgICB9XG5cbiAgICBpZiAobXggIT09IDAgJiYgbXkgIT09IDApIHtcbiAgICAgIG14ICo9IDAuNzA3MTtcbiAgICAgIG15ICo9IDAuNzA3MTtcbiAgICB9XG4gICAgcmV0dXJuIHsgbXgsIG15IH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMucGxheWVyO1xuICAgIGlmIChwLmludnVsblRpbWVyID4gMCkgcC5pbnZ1bG5UaW1lciAtPSBkdDtcbiAgICBpZiAocC5mbGFzaFRpbWVyID4gMCkge1xuICAgICAgcC5mbGFzaFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHAuZmxhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNrIGhvbGQtdG8tY2hhcmdlXG4gICAgaWYgKHRoaXMuc3RyaWtlSGVsZCkge1xuICAgICAgdGhpcy5zdHJpa2VIb2xkVGltZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0cmlrZUhvbGRUaW1lID49IENIQVJHRV9IT0xEX1RIUkVTSE9MRCAmJiBwLnN0YXRlICE9PSAnaHVydCcpIHtcbiAgICAgICAgdGhpcy5kcmF3Q2hhcmdlQXVyYSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYXJnZVJpbmcuY2xlYXIoKTtcbiAgICAgIHRoaXMuY2hhcmdlUmVhZHlUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFZlcnRpY2FsIEp1bXAgUGh5c2ljc1xuICAgIGlmIChwLnogPiAwIHx8IHAudnogPiAwKSB7XG4gICAgICBwLnogKz0gcC52eiAqIGR0O1xuICAgICAgcC52eiAtPSBHUkFWSVRZICogZHQ7XG4gICAgICBpZiAocC56IDw9IDApIHtcbiAgICAgICAgcC56ID0gMDtcbiAgICAgICAgcC52eiA9IDA7XG4gICAgICAgIGlmIChwLnN0YXRlID09PSAnanVtcCcpIHtcbiAgICAgICAgICBwLnN0YXRlID0gJ2lkbGUnO1xuICAgICAgICAgIHRoaXMuc3Bhd25EdXN0UHVmZihwLngsIHAueSwgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIb3Jpem9udGFsICYgTGFuZSBNb3ZlbWVudFxuICAgIGNvbnN0IHsgbXgsIG15IH0gPSB0aGlzLmdldE1vdmVBeGVzKCk7XG4gICAgaWYgKHAuc3RhdGUgPT09ICdpZGxlJyB8fCBwLnN0YXRlID09PSAnd2FsaycgfHwgcC5zdGF0ZSA9PT0gJ2p1bXAnKSB7XG4gICAgICBwLnZ4ID0gbXggKiBQTEFZRVJfU1BFRURfWDtcbiAgICAgIHAudnkgPSBteSAqIFBMQVlFUl9TUEVFRF9ZO1xuICAgICAgaWYgKG14ICE9PSAwKSBwLmZhY2luZyA9IG14ID4gMCA/IDEgOiAtMTtcblxuICAgICAgaWYgKHAueiA8PSAwKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhteCkgPiAwLjA1IHx8IE1hdGguYWJzKG15KSA+IDAuMDUpIHtcbiAgICAgICAgICBpZiAocC5zdGF0ZSAhPT0gJ3dhbGsnKSB7XG4gICAgICAgICAgICBwLnN0YXRlID0gJ3dhbGsnO1xuICAgICAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnaGVyb193YWxrX2xvb3AnLCB0cnVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHAuc3RhdGUgIT09ICdpZGxlJykge1xuICAgICAgICAgICAgcC5zdGF0ZSA9ICdpZGxlJztcbiAgICAgICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnN0b3AoKTtcbiAgICAgICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRleHR1cmUoJ2hlcm9fYmFzZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChwLnN0YXRlID09PSAnanVtcCcpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0VGV4dHVyZSgnaGVyb19qdW1wJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLnN0YXRlID09PSAnYXR0YWNrJykge1xuICAgICAgcC5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgcC52eCAqPSBNYXRoLnBvdygwLjA2LCBkdCk7XG4gICAgICBwLnZ5ID0gbXkgKiBQTEFZRVJfU1BFRURfWSAqIDAuMzU7XG5cbiAgICAgIGlmIChwLmhpdFdpbmRvd0FjdGl2ZSkge1xuICAgICAgICB0aGlzLmNoZWNrUGxheWVyU3RyaWtlSGl0cygpO1xuICAgICAgfVxuICAgICAgaWYgKHAuc3RhdGVUaW1lciA8PSAwKSB7XG4gICAgICAgIHAuaGl0V2luZG93QWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHAuc3RhdGUgPSBwLnogPiAwID8gJ2p1bXAnIDogJ2lkbGUnO1xuICAgICAgICBpZiAocC5zdGF0ZSA9PT0gJ2lkbGUnKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc3RvcCgpO1xuICAgICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRleHR1cmUoJ2hlcm9fYmFzZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwLnN0YXRlID09PSAnZ3JhYl9zcGluJykge1xuICAgICAgcC5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgLy8gU3BpbiB2aXN1YWwgZmxpcFxuICAgICAgcC5mYWNpbmcgPSBNYXRoLmZsb29yKHAuc3RhdGVUaW1lciAqIDIyKSAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgICBpZiAocC5zdGF0ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgcC5zdGF0ZSA9ICdpZGxlJztcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc3RvcCgpO1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUZXh0dXJlKCdoZXJvX2Jhc2UnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHAuc3RhdGUgPT09ICdodXJ0Jykge1xuICAgICAgcC5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgcC52eCAqPSBNYXRoLnBvdygwLjA1LCBkdCk7XG4gICAgICBwLnZ5ID0gMDtcbiAgICAgIGlmIChwLnN0YXRlVGltZXIgPD0gMCkge1xuICAgICAgICBwLnN0YXRlID0gJ2lkbGUnO1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5zdG9wKCk7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRleHR1cmUoJ2hlcm9fYmFzZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgcC55ICs9IHAudnkgKiBkdDtcblxuICAgIC8vIENsYW1wIHRvIHN0cmVldCBib3VuZHMgJiBjdXJyZW50IGNhbWVyYSBhcmVuYVxuICAgIGNvbnN0IG1pblBsYXlYID0gdGhpcy5jYW1NaW5YICsgMjQ7XG4gICAgY29uc3QgbWF4UGxheVggPSB0aGlzLmNhbU1heFggKyBHQU1FX1dJRFRIIC0gMjQ7XG4gICAgcC54ID0gUGhhc2VyLk1hdGguQ2xhbXAocC54LCBtaW5QbGF5WCwgbWF4UGxheVgpO1xuICAgIHAueSA9IFBoYXNlci5NYXRoLkNsYW1wKHAueSwgTEFORV9NSU5fWSwgTEFORV9NQVhfWSk7XG5cbiAgICAvLyBVcGRhdGUgZGlzcGxheSBvYmplY3RzXG4gICAgY29uc3QgdmlzdWFsWSA9IHAueSAtIHAuejtcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgY29uc3Qgc2hhZG93U2NhbGUgPSBNYXRoLm1heCgwLjQ1LCAxIC0gcC56IC8gMjYwKTtcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXRTY2FsZShzaGFkb3dTY2FsZSwgc2hhZG93U2NhbGUpO1xuICAgIHRoaXMucGxheWVyU2hhZG93LnNldERlcHRoKHAueSAtIDEpO1xuXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihwLngsIHZpc3VhbFkpXG4gICAgICAuc2V0RmxpcFgocC5mYWNpbmcgPCAwKVxuICAgICAgLnNldERlcHRoKHAueSk7XG5cbiAgICAvLyBCaWcgSGVhZCBvdmVybGF5IHRyYWNraW5nXG4gICAgY29uc3Qgd2Fsa0JvYiA9IHAuc3RhdGUgPT09ICd3YWxrJyA/IE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxOCkgKiAyIDogMDtcbiAgICBjb25zdCBjcm91Y2hPZmZzZXQgPSBwLnN0YXRlID09PSAnYXR0YWNrJyAmJiBwLmN1cnJlbnRTdHJpa2UgPT09ICd1cHBlcmN1dCcgPyAtMTAgOiAwO1xuICAgIHRoaXMucGxheWVySGVhZE92ZXJsYXlcbiAgICAgIC5zZXRQb3NpdGlvbihwLnggKyBwLmZhY2luZyAqIDIsIHZpc3VhbFkgLSA5NiArIHdhbGtCb2IgKyBjcm91Y2hPZmZzZXQpXG4gICAgICAuc2V0RmxpcFgocC5mYWNpbmcgPCAwKVxuICAgICAgLnNldERlcHRoKHAueSArIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hhcmdlQXVyYSgpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wbGF5ZXI7XG4gICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAyNSk7XG4gICAgdGhpcy5jaGFyZ2VSaW5nLmNsZWFyKCk7XG4gICAgdGhpcy5jaGFyZ2VSaW5nLmxpbmVTdHlsZSgzLCAweGZmYjcwMywgcHVsc2UpO1xuICAgIHRoaXMuY2hhcmdlUmluZy5zdHJva2VDaXJjbGUocC54LCBwLnkgLSBwLnogLSA2MCwgNDIgKyBwdWxzZSAqIDYpO1xuICAgIHRoaXMuY2hhcmdlUmluZy5saW5lU3R5bGUoMiwgMHgwMGU1ZmYsIHB1bHNlICogMC44KTtcbiAgICB0aGlzLmNoYXJnZVJpbmcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55IC0gcC56IC0gNjAsIDMyKTtcbiAgICB0aGlzLmNoYXJnZVJpbmcuc2V0RGVwdGgocC55ICsgMik7XG5cbiAgICB0aGlzLmNoYXJnZVJlYWR5VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHAueCwgcC55IC0gcC56IC0gMTM4KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrUGxheWVyU3RyaWtlSGl0cygpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wbGF5ZXI7XG4gICAgY29uc3QgZG1nTXVsdCA9IDEgKyBwLnBvd2VyTGV2ZWwgKiAwLjM1O1xuXG4gICAgbGV0IHJhbmdlWCA9IDc2O1xuICAgIGxldCBiYXNlRG1nID0gMjA7XG4gICAgbGV0IGtiWCA9IDE2MDtcbiAgICBsZXQga2JaID0gMDtcbiAgICBsZXQgdGFnID0gJyc7XG5cbiAgICBzd2l0Y2ggKHAuY3VycmVudFN0cmlrZSkge1xuICAgICAgY2FzZSAnbHVuZ2UnOlxuICAgICAgICByYW5nZVggPSA4ODtcbiAgICAgICAgYmFzZURtZyA9IDE4O1xuICAgICAgICBrYlggPSAxMzU7XG4gICAgICAgIHRhZyA9ICdMVU5HRSc7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnaG9vayc6XG4gICAgICAgIHJhbmdlWCA9IDgyO1xuICAgICAgICBiYXNlRG1nID0gMjI7XG4gICAgICAgIGtiWCA9IDIxMDtcbiAgICAgICAgdGFnID0gJ0hPT0snO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3VwcGVyY3V0JzpcbiAgICAgICAgcmFuZ2VYID0gNzA7XG4gICAgICAgIGJhc2VEbWcgPSAyNjtcbiAgICAgICAga2JYID0gMTIwO1xuICAgICAgICBrYlogPSAyOTA7XG4gICAgICAgIHRhZyA9ICdVUFBFUkNVVCEnO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2ZsdXJyeSc6XG4gICAgICAgIHJhbmdlWCA9IDc4O1xuICAgICAgICBiYXNlRG1nID0gMTM7XG4gICAgICAgIGtiWCA9IDU1O1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2NoYXJnZSc6XG4gICAgICAgIHJhbmdlWCA9IDEyNDtcbiAgICAgICAgYmFzZURtZyA9IDQ0O1xuICAgICAgICBrYlggPSAzMjA7XG4gICAgICAgIGtiWiA9IDE4MDtcbiAgICAgICAgdGFnID0gJzJYIENIQVJHRSEnO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Fpcl9raWNrJzpcbiAgICAgICAgcmFuZ2VYID0gODQ7XG4gICAgICAgIGJhc2VEbWcgPSAyNDtcbiAgICAgICAga2JYID0gMjIwO1xuICAgICAgICBrYlogPSA5MDtcbiAgICAgICAgdGFnID0gJ0FJUiBLSUNLISc7XG4gICAgICAgIGJyZWFrO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY29uc3QgaGl0RG1nID0gTWF0aC5yb3VuZChiYXNlRG1nICogZG1nTXVsdCk7XG5cbiAgICAvLyBDaGVjayBlbmVteSBoaXRzXG4gICAgZm9yIChjb25zdCBlIG9mIFsuLi50aGlzLmVuZW1pZXNdKSB7XG4gICAgICBpZiAoZS5zdGF0ZSA9PT0gJ2tvJyB8fCBwLmFscmVhZHlIaXRJZHMuaGFzKGUuaWQpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gZS54IC0gcC54O1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmFicyhlLnkgLSBwLnkpO1xuICAgICAgY29uc3QgaW5Gcm9udCA9IHAuZmFjaW5nID4gMCA/IGR4ID49IC0yNCAmJiBkeCA8PSByYW5nZVggOiBkeCA8PSAyNCAmJiBkeCA+PSAtcmFuZ2VYO1xuICAgICAgaWYgKGluRnJvbnQgJiYgZHkgPD0gTEFORV9ISVRfVE9MRVJBTkNFKSB7XG4gICAgICAgIHAuYWxyZWFkeUhpdElkcy5hZGQoZS5pZCk7XG4gICAgICAgIHRoaXMuYXBwbHlEYW1hZ2VUb0VuZW15KGUsIGhpdERtZywgcC5mYWNpbmcgKiBrYlgsIGtiWiwgdGFnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBvaWwgYmFycmVsIHN0cmlrZXNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iYXJyZWxzKSB7XG4gICAgICBpZiAoYi5leHBsb2RlZCB8fCBwLmFscmVhZHlIaXRJZHMuaGFzKGIuaWQpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gYi54IC0gcC54O1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmFicyhiLnkgLSBwLnkpO1xuICAgICAgY29uc3QgaW5Gcm9udCA9IHAuZmFjaW5nID4gMCA/IGR4ID49IC0yMCAmJiBkeCA8PSByYW5nZVggOiBkeCA8PSAyMCAmJiBkeCA+PSAtcmFuZ2VYO1xuICAgICAgaWYgKGluRnJvbnQgJiYgZHkgPD0gTEFORV9ISVRfVE9MRVJBTkNFKSB7XG4gICAgICAgIHAuYWxyZWFkeUhpdElkcy5hZGQoYi5pZCk7XG4gICAgICAgIHRoaXMuaWduaXRlQmFycmVsKGIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlEYW1hZ2VUb0VuZW15KFxuICAgIGU6IEVuZW15RW50aXR5LFxuICAgIGRtZzogbnVtYmVyLFxuICAgIGtiVng6IG51bWJlcixcbiAgICBrYlZ6OiBudW1iZXIsXG4gICAgc3RyaWtlVGFnOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ291bnRlciA9IGUuc3RhdGUgPT09ICd3aW5kdXAnO1xuXG4gICAgaWYgKGlzQ291bnRlcikge1xuICAgICAgLy8gQ09VTlRFUiBLTyEhXG4gICAgICB0aGlzLnJ1bkNvdW50ZXJLT3MrKztcbiAgICAgIHRoaXMuY29tYm8gKz0gMjtcbiAgICAgIHRoaXMuY29tYm9UaW1lciA9IDIuODtcbiAgICAgIHRoaXMubWF4Q29tYm8gPSBNYXRoLm1heCh0aGlzLm1heENvbWJvLCB0aGlzLmNvbWJvKTtcblxuICAgICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jb3VudGVyX2tvJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLmhpdFN0b3BUaW1lciA9IDAuMDk1O1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTc1LCAwLjAxNSk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKGUueCwgZS55IC0gNjUsIDB4MDBlNWZmLCAxOCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKGUueCwgZS55IC0gNjUsIDB4ZmZiNzAzLCAxMik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGUueCwgZS55IC0gMTM1LCAnQ09VTlRFUiBLTyEnLCAnIzAwZTVmZicsICcxNXB4Jyk7XG5cbiAgICAgIGlmIChlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnKSB7XG4gICAgICAgIGNvbnN0IGNyaXQgPSBkbWcgKiAzO1xuICAgICAgICBlLmhwID0gTWF0aC5tYXgoMCwgZS5ocCAtIGNyaXQpO1xuICAgICAgICBlLnN0YXRlID0gJ2h1cnQnO1xuICAgICAgICBlLnN0YXRlVGltZXIgPSAwLjQ4O1xuICAgICAgICBlLnZ4ID0ga2JWeCAqIDAuNztcbiAgICAgICAgZS52eiA9IE1hdGgubWF4KGtiVnosIDEyMCk7XG4gICAgICAgIGUud2FybkJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmFkZFNjb3JlKDM1MCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZS54LCBlLnkgLSA5NSwgYC0ke2NyaXR9IENSSVQhYCwgJyNmZmI3MDMnLCAnMTNweCcpO1xuICAgICAgICBpZiAoZS5ocCA8PSAwKSB0aGlzLmtub2Nrb3V0RW5lbXkoZSwga2JWeCwgMjQwLCB0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWRkU2NvcmUoMjUwKTtcbiAgICAgICAgdGhpcy5rbm9ja291dEVuZW15KGUsIGtiVnggKiAxLjY1LCBNYXRoLm1heChrYlZ6LCAyNjApLCB0cnVlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBOb3JtYWwgLyBIZWF2eSBoaXRcbiAgICBlLmhwID0gTWF0aC5tYXgoMCwgZS5ocCAtIGRtZyk7XG4gICAgZS5oaXRGbGFzaFRpbWVyID0gMC4xMTtcbiAgICBlLnNwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgIGUuaGVhZE92ZXJsYXkuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICBlLndhcm5CYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY29tYm8rKztcbiAgICB0aGlzLmNvbWJvVGltZXIgPSAyLjY7XG4gICAgdGhpcy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMubWF4Q29tYm8sIHRoaXMuY29tYm8pO1xuXG4gICAgdGhpcy5zcGF3blNwYXJrcyhlLngsIGUueSAtIDYwLCAweGZmYjcwMywgOSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIGUueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTEwLCAxMCksXG4gICAgICBlLnkgLSA5NixcbiAgICAgIHN0cmlrZVRhZyA/IGAke3N0cmlrZVRhZ30gLSR7ZG1nfWAgOiBgLSR7ZG1nfWAsXG4gICAgICAnI2ZmZDE2NicsXG4gICAgICAnMTFweCcsXG4gICAgKTtcblxuICAgIGlmIChkbWcgPj0gMjUpIHtcbiAgICAgIHRoaXMuaGl0U3RvcFRpbWVyID0gMC4wNTU7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaXRTdG9wVGltZXIgPSAwLjAyNTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDYwLCAwLjAwNCk7XG4gICAgfVxuXG4gICAgdGhpcy5hZGRTY29yZSgyNSArIHRoaXMuY29tYm8gKiA1KTtcblxuICAgIGlmIChlLmhwIDw9IDApIHtcbiAgICAgIHRoaXMua25vY2tvdXRFbmVteShlLCBrYlZ4LCBNYXRoLm1heChrYlZ6LCAxODApLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEJvc3MgaGFzIHN1cGVyLWFybW9yIGR1cmluZyBsdW5nZSwgZmxpbmNoZXMgbGlnaHRseSB1bmxlc3MgaGVhdnkvdXBwZXJjdXRcbiAgICAgIGlmIChlLmFyY2hldHlwZSAhPT0gJ2Jvc3MnIHx8IGRtZyA+PSAyNikge1xuICAgICAgICBlLnN0YXRlID0gJ2h1cnQnO1xuICAgICAgICBlLnN0YXRlVGltZXIgPSBlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnID8gMC4yMiA6IDAuMzA7XG4gICAgICAgIGUudnggPSBrYlZ4ICogKGUuYXJjaGV0eXBlID09PSAnYm9zcycgPyAwLjQgOiAxKTtcbiAgICAgICAgaWYgKGtiVnogPiAwKSBlLnZ6ID0ga2JWeiAqIChlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnID8gMC40NSA6IDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUga25vY2tvdXRFbmVteShlOiBFbmVteUVudGl0eSwga2JWeDogbnVtYmVyLCBrYlZ6OiBudW1iZXIsIGlzQ291bnRlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIGUuc3RhdGUgPSAna28nO1xuICAgIGUuc3RhdGVUaW1lciA9IDAuODU7XG4gICAgZS52eCA9IGtiVnggPT09IDAgPyB0aGlzLnBsYXllci5mYWNpbmcgKiAyMjAgOiBrYlZ4O1xuICAgIGUudnogPSBrYlZ6O1xuICAgIGUud2FybkJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGUuaHBCYXJCZz8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgZS5ocEJhckZpbGw/LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5ydW5LT3MrKztcbiAgICB0aGlzLmFkZFNjb3JlKGUuYXJjaGV0eXBlID09PSAnYm9zcycgPyAyMDAwIDogaXNDb3VudGVyID8gMjAwIDogMTIwKTtcblxuICAgIGlmIChlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnKSB7XG4gICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2V4cGxvc2lvbicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICB0aGlzLmhpdFN0b3BUaW1lciA9IDAuMTY7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgzODAsIDAuMDIpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhlLngsIGUueSAtIDc1LCAweGZmM2I1YywgMjgpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhlLngsIGUueSAtIDc1LCAweGZmYjcwMywgMjIpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChlLngsIGUueSAtIDE0MCwgJ09WRVJMT1JEIERFRkVBVEVEIScsICcjZmZiNzAzJywgJzE0cHgnKTtcbiAgICB9IGVsc2UgaWYgKCFpc0NvdW50ZXIpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZS54LCBlLnkgLSAxMTAsICdLTyEnLCAnI2ZmNmI2YicsICcxM3B4Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXYXZlcyhfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1cnJlbnRXYXZlSWR4ID49IFdBVkVTLmxlbmd0aCkgcmV0dXJuO1xuICAgIGNvbnN0IHdhdmUgPSBXQVZFU1t0aGlzLmN1cnJlbnRXYXZlSWR4XTtcbiAgICB0aGlzLmN1cnJlbnRCbG9jayA9IHdhdmUuYmxvY2s7XG5cbiAgICBpZiAoIXRoaXMud2F2ZVRyaWdnZXJlZCkge1xuICAgICAgaWYgKHRoaXMucGxheWVyLnggPj0gd2F2ZS50cmlnZ2VyWCkge1xuICAgICAgICB0aGlzLndhdmVUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLndhdmVDbGVhcmVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuY2FtTWluWCA9IHdhdmUuYXJlbmFYO1xuICAgICAgICB0aGlzLmNhbU1heFggPSB3YXZlLmFyZW5hWDtcbiAgICAgICAgdGhpcy5nb0Fycm93VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgICBpZiAod2F2ZS5ibG9jayA+IDEgJiYgdGhpcy5jdXJyZW50V2F2ZUlkeCAlIDIgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoQkxPQ0tfTkFNRVNbd2F2ZS5ibG9jayAtIDFdLCB3YXZlLmJsb2NrID09PSAzID8gJyNmZjNiNWMnIDogJyNmZmI3MDMnKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNwYXduIHdhdmUgZW5lbWllcyFcbiAgICAgICAgZm9yIChjb25zdCBzcCBvZiB3YXZlLnNwYXducykge1xuICAgICAgICAgIGNvbnN0IHNwYXduWCA9XG4gICAgICAgICAgICBzcC5zaWRlID09PSAncmlnaHQnXG4gICAgICAgICAgICAgID8gd2F2ZS5hcmVuYVggKyBHQU1FX1dJRFRIICsgUGhhc2VyLk1hdGguQmV0d2VlbigxMCwgNzApXG4gICAgICAgICAgICAgIDogd2F2ZS5hcmVuYVggLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEwLCA2MCk7XG4gICAgICAgICAgY29uc3Qgc3Bhd25ZID0gUGhhc2VyLk1hdGguQ2xhbXAoNjEwICsgc3AubGFuZU9mZnNldCwgTEFORV9NSU5fWSArIDgsIExBTkVfTUFYX1kgLSA4KTtcbiAgICAgICAgICB0aGlzLnNwYXduRW5lbXkoc3AuYXJjaGV0eXBlLCBzcGF3blgsIHNwYXduWSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3YXZlIGlzIGNsZWFyZWRcbiAgICBjb25zdCBhbGl2ZUNvdW50ID0gdGhpcy5lbmVtaWVzLmZpbHRlcigoZSkgPT4gZS5zdGF0ZSAhPT0gJ2tvJykubGVuZ3RoO1xuICAgIGlmIChhbGl2ZUNvdW50ID09PSAwICYmICF0aGlzLndhdmVDbGVhcmVkKSB7XG4gICAgICB0aGlzLndhdmVDbGVhcmVkID0gdHJ1ZTtcblxuICAgICAgaWYgKHdhdmUuZHJvcFBpY2t1cCkge1xuICAgICAgICB0aGlzLnNwYXduUGlja3VwKHdhdmUuZHJvcFBpY2t1cCwgd2F2ZS5hcmVuYVggKyBHQU1FX1dJRFRIICogMC42LCA2MjApO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5jdXJyZW50V2F2ZUlkeCA9PT0gV0FWRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICAvLyBEZWZlYXRlZCBmaW5hbCB3YXZlIC8gT3ZlcmxvcmQhXG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5NTAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgICB0aGlzLmVuZFJ1bigndmljdG9yeScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmN1cnJlbnRXYXZlSWR4Kys7XG4gICAgICAgIHRoaXMud2F2ZVRyaWdnZXJlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmNhbU1heFggPSBXT1JMRF9XSURUSCAtIEdBTUVfV0lEVEg7XG4gICAgICAgIHRoaXMuZ29BcnJvd1RleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9waWNrdXAnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja0VuZW15RmFjZSgpOiBFeGNsdWRlPEVuZW15RmFjZU1vZGUsICdtaXhlZCc+IHtcbiAgICBpZiAoZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZSAhPT0gJ21peGVkJykge1xuICAgICAgcmV0dXJuIGdsb2JhbFNhdmVEYXRhLmVuZW15RmFjZU1vZGU7XG4gICAgfVxuICAgIGNvbnN0IGFsbDogQXJyYXk8RXhjbHVkZTxFbmVteUZhY2VNb2RlLCAnbWl4ZWQnPj4gPSBbXG4gICAgICAnYmVhbmllJyxcbiAgICAgICdtb2hhd2snLFxuICAgICAgJ3NoYWRlcycsXG4gICAgICAnYnJ1aXNlcicsXG4gICAgICAnY3liZXInLFxuICAgIF07XG4gICAgY29uc3QgcGlja2VkID0gYWxsW3RoaXMuZmFjZVJvdW5kUm9iaW4gJSBhbGwubGVuZ3RoXTtcbiAgICB0aGlzLmZhY2VSb3VuZFJvYmluKys7XG4gICAgcmV0dXJuIHBpY2tlZDtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FbmVteShhcmNoZXR5cGU6IEVuZW15QXJjaGV0eXBlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZhY2VLZXkgPSB0aGlzLnBpY2tFbmVteUZhY2UoKTtcbiAgICBsZXQgdGV4ID0gJ2VuZW15X3B1bmtfYmFzZSc7XG4gICAgbGV0IHdhbGtBbmltID0gJ3B1bmtfd2Fsa19sb29wJztcbiAgICBsZXQgc2NhbGUgPSBQVU5LX1NDQUxFO1xuICAgIGxldCBocCA9IDQ4O1xuICAgIGxldCBkYW1hZ2UgPSAxMTtcbiAgICBsZXQgc3BlZWQgPSA5NTtcbiAgICBsZXQgaGVhZE9mZnNldCA9IDk1O1xuICAgIGxldCBoZWFkU2NhbGVOb3JtYWwgPSAwLjE0NTtcblxuICAgIGlmIChhcmNoZXR5cGUgPT09ICdicnVpc2VyJykge1xuICAgICAgdGV4ID0gJ2VuZW15X2JydWlzZXJfYmFzZSc7XG4gICAgICB3YWxrQW5pbSA9ICdicnVpc2VyX3dhbGtfbG9vcCc7XG4gICAgICBzY2FsZSA9IEJSVUlTRVJfU0NBTEU7XG4gICAgICBocCA9IDg4O1xuICAgICAgZGFtYWdlID0gMTg7XG4gICAgICBzcGVlZCA9IDc0O1xuICAgICAgaGVhZE9mZnNldCA9IDEwNDtcbiAgICAgIGhlYWRTY2FsZU5vcm1hbCA9IDAuMTU1O1xuICAgIH0gZWxzZSBpZiAoYXJjaGV0eXBlID09PSAnYW1idXNoZXInKSB7XG4gICAgICB0ZXggPSAnZW5lbXlfYW1idXNoZXJfYmFzZSc7XG4gICAgICB3YWxrQW5pbSA9ICdhbWJ1c2hlcl93YWxrX2xvb3AnO1xuICAgICAgc2NhbGUgPSBBTUJVU0hFUl9TQ0FMRTtcbiAgICAgIGhwID0gNTY7XG4gICAgICBkYW1hZ2UgPSAxNDtcbiAgICAgIHNwZWVkID0gMTMyO1xuICAgICAgaGVhZE9mZnNldCA9IDg0O1xuICAgICAgaGVhZFNjYWxlTm9ybWFsID0gMC4xNDtcbiAgICB9IGVsc2UgaWYgKGFyY2hldHlwZSA9PT0gJ2Jvc3MnKSB7XG4gICAgICB0ZXggPSAnYm9zc19vdmVybG9yZF9iYXNlJztcbiAgICAgIHdhbGtBbmltID0gJ2Jvc3Nfd2Fsa19sb29wJztcbiAgICAgIHNjYWxlID0gQk9TU19TQ0FMRTtcbiAgICAgIGhwID0gNDIwO1xuICAgICAgZGFtYWdlID0gMjQ7XG4gICAgICBzcGVlZCA9IDg2O1xuICAgICAgaGVhZE9mZnNldCA9IDEzMjtcbiAgICAgIGhlYWRTY2FsZU5vcm1hbCA9IDAuMTU7XG4gICAgICB0aGlzLmJvc3NTcGF3bmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYm9zc0h1ZEdyb3VwLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2Jvc3Nfcm9hcicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ1dBUk5JTkc6XFxuQVJNT1JFRCBPVkVSTE9SRCEnLCAnI2ZmM2I1YycpO1xuICAgIH1cblxuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoeCwgeSwgYXJjaGV0eXBlID09PSAnYm9zcycgPyA3NCA6IDQ2LCAxNSwgMHgwMDAwMDAsIDAuNTUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHgsIHksIHRleClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKHNjYWxlKTtcbiAgICBzcHJpdGUucGxheSh3YWxrQW5pbSk7XG5cbiAgICBjb25zdCBoZWFkT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHgsIHkgLSBoZWFkT2Zmc2V0LCAnaGVhZHNfc2hlZXQnLCBIRUFEX0ZSQU1FX01BUFtmYWNlS2V5XS5mcmFtZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg4KTtcblxuICAgIGNvbnN0IHdhcm5CYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5IC0gaGVhZE9mZnNldCAtIDU0LCAnIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiNzAzJyxcbiAgICAgICAgc3Ryb2tlOiAnI2Q5MDQyOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA5MGExNCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0RGVwdGgoOTEwMCk7XG5cbiAgICBsZXQgaHBCYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSB8IHVuZGVmaW5lZDtcbiAgICBsZXQgaHBCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgdW5kZWZpbmVkO1xuICAgIGlmIChhcmNoZXR5cGUgIT09ICdib3NzJykge1xuICAgICAgaHBCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh4LCB5IC0gaGVhZE9mZnNldCAtIDM2LCAzNiwgNSwgMHgxNjE5MmIpLnNldERlcHRoKHkgKyA0KTtcbiAgICAgIGhwQmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoeCAtIDE4LCB5IC0gaGVhZE9mZnNldCAtIDM2LCAzNiwgNSwgMHhmZjVkOGYpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoeSArIDUpO1xuICAgIH1cblxuICAgIGNvbnN0IGVudGl0eTogRW5lbXlFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIGFyY2hldHlwZSxcbiAgICAgIGZhY2VLZXksXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHo6IDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ6OiAwLFxuICAgICAgZmFjaW5nOiB4ID4gdGhpcy5wbGF5ZXIueCA/IC0xIDogMSxcbiAgICAgIGhwLFxuICAgICAgbWF4SHA6IGhwLFxuICAgICAgZGFtYWdlLFxuICAgICAgc3BlZWQsXG4gICAgICBzY2FsZSxcbiAgICAgIGhlYWRPZmZzZXRGcm9tRmVldDogaGVhZE9mZnNldCxcbiAgICAgIGhlYWRTY2FsZU5vcm1hbCxcbiAgICAgIHN0YXRlOiAnd2FsaycsXG4gICAgICBzdGF0ZVRpbWVyOiAwLFxuICAgICAgYXR0YWNrQ29vbGRvd246IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjUsIDEuNCksXG4gICAgICBoaXRGbGFzaFRpbWVyOiAwLFxuICAgICAgYWxyZWFkeUhpdFBsYXllclRoaXNTd2luZzogZmFsc2UsXG4gICAgICBzcHJpdGUsXG4gICAgICBzaGFkb3csXG4gICAgICBoZWFkT3ZlcmxheSxcbiAgICAgIHdhcm5CYWRnZSxcbiAgICAgIGhwQmFyQmcsXG4gICAgICBocEJhckZpbGwsXG4gICAgfTtcblxuICAgIHRoaXMuc3luY0VuZW15SGVhZEFwcGVhcmFuY2UoZW50aXR5KTtcbiAgICBpZiAoYXJjaGV0eXBlID09PSAnYm9zcycpIHtcbiAgICAgIHRoaXMuYm9zc0VudGl0eSA9IGVudGl0eTtcbiAgICB9XG4gICAgdGhpcy5lbmVtaWVzLnB1c2goZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0VuZW15SGVhZEFwcGVhcmFuY2UoZTogRW5lbXlFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBpc0JpZyA9IGdsb2JhbFNhdmVEYXRhLmhlYWRNb2RlID09PSAnYmlnJztcbiAgICBpZiAoZS5hcmNoZXR5cGUgPT09ICdib3NzJykge1xuICAgICAgLy8gQm9zcyBrZWVwcyBpY29uaWMgZ2xvd2luZyByZWQgdmlzb3IgaGVsbWV0IGluIE5vcm1hbCBtb2RlLCBodWdlIGNyaW1zb24gQ3liZXIgVmlzb3IgaW4gQmlnIEhlYWQgbW9kZVxuICAgICAgZS5oZWFkT3ZlcmxheS5zZXRWaXNpYmxlKGlzQmlnKTtcbiAgICAgIGUuaGVhZE92ZXJsYXkuc2V0RnJhbWUoSEVBRF9GUkFNRV9NQVAuY3liZXIuZnJhbWUpO1xuICAgICAgZS5oZWFkT3ZlcmxheS5zZXRUaW50KDB4ZmYzYjVjKTtcbiAgICAgIGUuaGVhZE92ZXJsYXkuc2V0U2NhbGUoMC4yNCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZmFjZUtleSA9XG4gICAgICBnbG9iYWxTYXZlRGF0YS5lbmVteUZhY2VNb2RlID09PSAnbWl4ZWQnID8gZS5mYWNlS2V5IDogZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZTtcbiAgICBlLmhlYWRPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gICAgZS5oZWFkT3ZlcmxheS5jbGVhclRpbnQoKTtcbiAgICBlLmhlYWRPdmVybGF5LnNldEZyYW1lKEhFQURfRlJBTUVfTUFQW2ZhY2VLZXldLmZyYW1lKTtcbiAgICBlLmhlYWRPdmVybGF5LnNldFNjYWxlKGlzQmlnID8gMC4yMTUgOiBlLmhlYWRTY2FsZU5vcm1hbCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVuZW1pZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUF0dGFja2VycyA9IHRoaXMuZW5lbWllcy5maWx0ZXIoXG4gICAgICAoZW4pID0+IGVuLnN0YXRlID09PSAnd2luZHVwJyB8fCBlbi5zdGF0ZSA9PT0gJ2x1bmdlJyxcbiAgICApLmxlbmd0aDtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmVuZW1pZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaV07XG5cbiAgICAgIGlmIChlLmhpdEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICAgIGUuaGl0Rmxhc2hUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKGUuaGl0Rmxhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgICAgZS5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgICAgZS5oZWFkT3ZlcmxheS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgICBpZiAoZS5hcmNoZXR5cGUgPT09ICdib3NzJykgZS5oZWFkT3ZlcmxheS5zZXRUaW50KDB4ZmYzYjVjKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHcmF2aXR5IGZvciBhaXJib3JuZSBqdWdnbGUgLyBLTyBrbm9ja2JhY2tcbiAgICAgIGlmIChlLnogPiAwIHx8IGUudnogPiAwKSB7XG4gICAgICAgIGUueiArPSBlLnZ6ICogZHQ7XG4gICAgICAgIGUudnogLT0gR1JBVklUWSAqIGR0O1xuICAgICAgICBpZiAoZS56IDw9IDApIHtcbiAgICAgICAgICBlLnogPSAwO1xuICAgICAgICAgIGUudnogPSAwO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChlLnN0YXRlID09PSAna28nKSB7XG4gICAgICAgIGUuc3RhdGVUaW1lciAtPSBkdDtcbiAgICAgICAgZS54ICs9IGUudnggKiBkdDtcbiAgICAgICAgZS52eCAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG4gICAgICAgIGUuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIGUuc3RhdGVUaW1lciAvIDAuODUpKTtcbiAgICAgICAgZS5oZWFkT3ZlcmxheS5zZXRBbHBoYShNYXRoLm1heCgwLCBlLnN0YXRlVGltZXIgLyAwLjg1KSk7XG4gICAgICAgIGUuc3ByaXRlLnNldEFuZ2xlKGUuZmFjaW5nICogLTU1KTtcbiAgICAgICAgdGhpcy5zeW5jRW5lbXlWaXN1YWxzKGUpO1xuXG4gICAgICAgIC8vIEtub2NrZWQgZW5lbWllcyBjYW4gc2xhbSBpbnRvIG9pbCBiYXJyZWxzIVxuICAgICAgICBpZiAoTWF0aC5hYnMoZS52eCkgPiA5MCkge1xuICAgICAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJhcnJlbHMpIHtcbiAgICAgICAgICAgIGlmICghYi5leHBsb2RlZCAmJiBNYXRoLmFicyhiLnggLSBlLngpIDwgNDAgJiYgTWF0aC5hYnMoYi55IC0gZS55KSA8IDM1KSB7XG4gICAgICAgICAgICAgIHRoaXMuaWduaXRlQmFycmVsKGIpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlLnN0YXRlVGltZXIgPD0gMCkge1xuICAgICAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBlLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgICAgICAgZS5oZWFkT3ZlcmxheS5kZXN0cm95KCk7XG4gICAgICAgICAgZS53YXJuQmFkZ2UuZGVzdHJveSgpO1xuICAgICAgICAgIGUuaHBCYXJCZz8uZGVzdHJveSgpO1xuICAgICAgICAgIGUuaHBCYXJGaWxsPy5kZXN0cm95KCk7XG4gICAgICAgICAgaWYgKHRoaXMuYm9zc0VudGl0eSA9PT0gZSkgdGhpcy5ib3NzRW50aXR5ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmVuZW1pZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5zdGF0ZSA9PT0gJ2h1cnQnKSB7XG4gICAgICAgIGUuc3RhdGVUaW1lciAtPSBkdDtcbiAgICAgICAgZS54ICs9IGUudnggKiBkdDtcbiAgICAgICAgZS52eCAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG4gICAgICAgIGlmIChlLnN0YXRlVGltZXIgPD0gMCAmJiBlLnogPD0gMCkge1xuICAgICAgICAgIGUuc3RhdGUgPSAnd2Fsayc7XG4gICAgICAgICAgZS5zcHJpdGUucGxheSh0aGlzLmdldFdhbGtBbmltS2V5KGUuYXJjaGV0eXBlKSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5zdGF0ZSA9PT0gJ3dpbmR1cCcpIHtcbiAgICAgICAgZS5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgICBlLnZ4ID0gMDtcbiAgICAgICAgLy8gRmxhc2ggISB3YXJuaW5nIGJhZGdlIHJhcGlkbHkhXG4gICAgICAgIGNvbnN0IGZsYXNoT24gPSBNYXRoLmZsb29yKGUuc3RhdGVUaW1lciAqIDE4KSAlIDIgPT09IDA7XG4gICAgICAgIGUud2FybkJhZGdlLnNldENvbG9yKGZsYXNoT24gPyAnI2ZmYjcwMycgOiAnI2ZmM2I1YycpO1xuICAgICAgICBlLndhcm5CYWRnZS5zZXRTY2FsZShmbGFzaE9uID8gMS4xNSA6IDAuOTUpO1xuICAgICAgICBlLndhcm5CYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgICAgIGlmIChlLnN0YXRlVGltZXIgPD0gMCkge1xuICAgICAgICAgIGUud2FybkJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIGUuc3RhdGUgPSAnbHVuZ2UnO1xuICAgICAgICAgIGUuc3RhdGVUaW1lciA9IGUuYXJjaGV0eXBlID09PSAnYm9zcycgPyAwLjQyIDogMC4zNDtcbiAgICAgICAgICBlLmFscmVhZHlIaXRQbGF5ZXJUaGlzU3dpbmcgPSBmYWxzZTtcbiAgICAgICAgICBlLnZ4ID0gZS5mYWNpbmcgKiAoZS5hcmNoZXR5cGUgPT09ICdhbWJ1c2hlcicgPyAyOTAgOiBlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnID8gMjQwIDogMjEwKTtcbiAgICAgICAgICBlLnNwcml0ZS5wbGF5KHRoaXMuZ2V0THVuZ2VBbmltS2V5KGUuYXJjaGV0eXBlKSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5zdGF0ZSA9PT0gJ2x1bmdlJykge1xuICAgICAgICBlLnN0YXRlVGltZXIgLT0gZHQ7XG4gICAgICAgIGUueCArPSBlLnZ4ICogZHQ7XG4gICAgICAgIGUudnggKj0gTWF0aC5wb3coMC4xNSwgZHQpO1xuXG4gICAgICAgIGlmICghZS5hbHJlYWR5SGl0UGxheWVyVGhpc1N3aW5nICYmIGUuc3RhdGVUaW1lciA8IDAuMjUpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IE1hdGguYWJzKGUueCAtIHRoaXMucGxheWVyLngpO1xuICAgICAgICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoZS55IC0gdGhpcy5wbGF5ZXIueSk7XG4gICAgICAgICAgaWYgKGR4IDw9IChlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnID8gNjggOiA1NCkgJiYgZHkgPD0gMzggJiYgdGhpcy5wbGF5ZXIueiA8IDQ2KSB7XG4gICAgICAgICAgICBlLmFscmVhZHlIaXRQbGF5ZXJUaGlzU3dpbmcgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5kYW1hZ2VQbGF5ZXIoZS5kYW1hZ2UsIGUuZmFjaW5nICogMTcwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZS5zdGF0ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICBlLnN0YXRlID0gJ3dhbGsnO1xuICAgICAgICAgIGUuYXR0YWNrQ29vbGRvd24gPSBlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnID8gMS4xIDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuMSwgMS44KTtcbiAgICAgICAgICBlLnNwcml0ZS5wbGF5KHRoaXMuZ2V0V2Fsa0FuaW1LZXkoZS5hcmNoZXR5cGUpLCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gV2FsayB0b3dhcmQgZmxhbmtpbmcgc3BvdCBuZWFyIHBsYXllclxuICAgICAgICBpZiAoZS5hdHRhY2tDb29sZG93biA+IDApIGUuYXR0YWNrQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGNvbnN0IHNpZGVPZmZzZXQgPSBlLmlkICUgMiA9PT0gMCA/IDY0IDogLTY0O1xuICAgICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5wbGF5ZXIueCArIHNpZGVPZmZzZXQ7XG4gICAgICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLnBsYXllci55ICsgKChlLmlkICUgMykgLSAxKSAqIDE0O1xuICAgICAgICBjb25zdCBkeCA9IHRhcmdldFggLSBlLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0WSAtIGUueTtcbiAgICAgICAgY29uc3QgZGlzdFRvUGxheWVyWCA9IE1hdGguYWJzKHRoaXMucGxheWVyLnggLSBlLngpO1xuICAgICAgICBjb25zdCBkaXN0VG9QbGF5ZXJZID0gTWF0aC5hYnModGhpcy5wbGF5ZXIueSAtIGUueSk7XG5cbiAgICAgICAgZS5mYWNpbmcgPSB0aGlzLnBsYXllci54ID49IGUueCA/IDEgOiAtMTtcblxuICAgICAgICBpZiAoXG4gICAgICAgICAgZGlzdFRvUGxheWVyWCA8PSAoZS5hcmNoZXR5cGUgPT09ICdib3NzJyA/IDExOCA6IDk2KSAmJlxuICAgICAgICAgIGRpc3RUb1BsYXllclkgPD0gMzQgJiZcbiAgICAgICAgICBlLmF0dGFja0Nvb2xkb3duIDw9IDAgJiZcbiAgICAgICAgICBhY3RpdmVBdHRhY2tlcnMgPCAyXG4gICAgICAgICkge1xuICAgICAgICAgIC8vIEJlZ2luIHRlbGVncmFwaGVkIHdpbmR1cCB3aXRoIGZsYXNoaW5nICFcbiAgICAgICAgICBlLnN0YXRlID0gJ3dpbmR1cCc7XG4gICAgICAgICAgZS5zdGF0ZVRpbWVyID1cbiAgICAgICAgICAgIGUuYXJjaGV0eXBlID09PSAnYnJ1aXNlcidcbiAgICAgICAgICAgICAgPyAwLjlcbiAgICAgICAgICAgICAgOiBlLmFyY2hldHlwZSA9PT0gJ2Jvc3MnXG4gICAgICAgICAgICAgICAgPyAwLjg1XG4gICAgICAgICAgICAgICAgOiBlLmFyY2hldHlwZSA9PT0gJ2FtYnVzaGVyJ1xuICAgICAgICAgICAgICAgICAgPyAwLjY1XG4gICAgICAgICAgICAgICAgICA6IDAuNzI7XG4gICAgICAgICAgZS5zcHJpdGUucGxheSh0aGlzLmdldFdpbmR1cEFuaW1LZXkoZS5hcmNoZXR5cGUpLCB0cnVlKTtcbiAgICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3RlbGVncmFwaCcsIHsgdm9sdW1lOiAwLjQyIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IG1vdmVYID0gTWF0aC5hYnMoZHgpID4gMTAgPyBNYXRoLnNpZ24oZHgpICogZS5zcGVlZCA6IDA7XG4gICAgICAgICAgY29uc3QgbW92ZVkgPSBNYXRoLmFicyhkeSkgPiA4ID8gTWF0aC5zaWduKGR5KSAqIChlLnNwZWVkICogMC42OCkgOiAwO1xuICAgICAgICAgIGUueCArPSBtb3ZlWCAqIGR0O1xuICAgICAgICAgIGUueSArPSBtb3ZlWSAqIGR0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGUueCA9IFBoYXNlci5NYXRoLkNsYW1wKGUueCwgdGhpcy5jYW1NaW5YIC0gNDAsIHRoaXMuY2FtTWF4WCArIEdBTUVfV0lEVEggKyA0MCk7XG4gICAgICBlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChlLnksIExBTkVfTUlOX1ksIExBTkVfTUFYX1kpO1xuICAgICAgdGhpcy5zeW5jRW5lbXlWaXN1YWxzKGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0VuZW15VmlzdWFscyhlOiBFbmVteUVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHZpc3VhbFkgPSBlLnkgLSBlLno7XG4gICAgZS5zaGFkb3cuc2V0UG9zaXRpb24oZS54LCBlLnkpLnNldERlcHRoKGUueSAtIDEpO1xuICAgIGUuc3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oZS54LCB2aXN1YWxZKVxuICAgICAgLnNldEZsaXBYKGUuZmFjaW5nIDwgMClcbiAgICAgIC5zZXREZXB0aChlLnkpO1xuXG4gICAgY29uc3QgYm9iID0gZS5zdGF0ZSA9PT0gJ3dhbGsnID8gTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDE1ICsgZS5pZCkgKiAyIDogMDtcbiAgICBjb25zdCBsdW5nZVNoaWZ0ID0gZS5zdGF0ZSA9PT0gJ2x1bmdlJyA/IGUuZmFjaW5nICogMTIgOiBlLnN0YXRlID09PSAnd2luZHVwJyA/IC1lLmZhY2luZyAqIDYgOiAwO1xuICAgIGUuaGVhZE92ZXJsYXlcbiAgICAgIC5zZXRQb3NpdGlvbihlLnggKyBsdW5nZVNoaWZ0LCB2aXN1YWxZIC0gZS5oZWFkT2Zmc2V0RnJvbUZlZXQgKyBib2IpXG4gICAgICAuc2V0RmxpcFgoZS5mYWNpbmcgPCAwKVxuICAgICAgLnNldERlcHRoKGUueSArIDEpO1xuXG4gICAgZS53YXJuQmFkZ2Uuc2V0UG9zaXRpb24oZS54LCB2aXN1YWxZIC0gZS5oZWFkT2Zmc2V0RnJvbUZlZXQgLSA1NCk7XG5cbiAgICBpZiAoZS5ocEJhckJnICYmIGUuaHBCYXJGaWxsKSB7XG4gICAgICBlLmhwQmFyQmcuc2V0UG9zaXRpb24oZS54LCB2aXN1YWxZIC0gZS5oZWFkT2Zmc2V0RnJvbUZlZXQgLSAzNikuc2V0RGVwdGgoZS55ICsgNCk7XG4gICAgICBlLmhwQmFyRmlsbFxuICAgICAgICAuc2V0UG9zaXRpb24oZS54IC0gMTgsIHZpc3VhbFkgLSBlLmhlYWRPZmZzZXRGcm9tRmVldCAtIDM2KVxuICAgICAgICAuc2V0RGVwdGgoZS55ICsgNSlcbiAgICAgICAgLnNldFNpemUoTWF0aC5tYXgoMCwgMzYgKiAoZS5ocCAvIGUubWF4SHApKSwgNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRXYWxrQW5pbUtleShhcmNoOiBFbmVteUFyY2hldHlwZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGFyY2ggPT09ICdib3NzJ1xuICAgICAgPyAnYm9zc193YWxrX2xvb3AnXG4gICAgICA6IGFyY2ggPT09ICdicnVpc2VyJ1xuICAgICAgICA/ICdicnVpc2VyX3dhbGtfbG9vcCdcbiAgICAgICAgOiBhcmNoID09PSAnYW1idXNoZXInXG4gICAgICAgICAgPyAnYW1idXNoZXJfd2Fsa19sb29wJ1xuICAgICAgICAgIDogJ3B1bmtfd2Fsa19sb29wJztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0V2luZHVwQW5pbUtleShhcmNoOiBFbmVteUFyY2hldHlwZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIGFyY2ggPT09ICdib3NzJ1xuICAgICAgPyAnYm9zc193aW5kdXAnXG4gICAgICA6IGFyY2ggPT09ICdicnVpc2VyJ1xuICAgICAgICA/ICdicnVpc2VyX3dpbmR1cCdcbiAgICAgICAgOiBhcmNoID09PSAnYW1idXNoZXInXG4gICAgICAgICAgPyAnYW1idXNoZXJfd2luZHVwJ1xuICAgICAgICAgIDogJ3B1bmtfd2luZHVwJztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0THVuZ2VBbmltS2V5KGFyY2g6IEVuZW15QXJjaGV0eXBlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYXJjaCA9PT0gJ2Jvc3MnXG4gICAgICA/ICdib3NzX2x1bmdlJ1xuICAgICAgOiBhcmNoID09PSAnYnJ1aXNlcidcbiAgICAgICAgPyAnYnJ1aXNlcl9sdW5nZSdcbiAgICAgICAgOiBhcmNoID09PSAnYW1idXNoZXInXG4gICAgICAgICAgPyAnYW1idXNoZXJfbHVuZ2UnXG4gICAgICAgICAgOiAncHVua19sdW5nZSc7XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZVBsYXllcihkbWc6IG51bWJlciwga2JWeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMucGxheWVyO1xuICAgIGlmIChwLmludnVsblRpbWVyID4gMCB8fCB0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHAuaHAgPSBNYXRoLm1heCgwLCBwLmhwIC0gZG1nKTtcbiAgICBwLmludnVsblRpbWVyID0gMC43MjtcbiAgICBwLmZsYXNoVGltZXIgPSAwLjE0O1xuICAgIHAuc3RhdGUgPSAnaHVydCc7XG4gICAgcC5zdGF0ZVRpbWVyID0gMC4yNDtcbiAgICBwLnZ4ID0ga2JWeDtcbiAgICB0aGlzLnN0cmlrZUhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmlrZUhvbGRUaW1lID0gMDtcbiAgICB0aGlzLmNvbWJvID0gMDtcblxuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRpbnQoMHhmZjNiNWMpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9odXJ0Jyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAxMik7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLngsIHAueSAtIDExNSwgYC0ke2RtZ31gLCAnI2ZmM2I1YycsICcxMnB4Jyk7XG5cbiAgICBpZiAocC5ocCA8PSAwKSB7XG4gICAgICB0aGlzLmVuZFJ1bignZ2FtZW92ZXInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGlnbml0ZUJhcnJlbChiOiBCYXJyZWxFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAoYi5leHBsb2RlZCkgcmV0dXJuO1xuICAgIGIuZXhwbG9kZWQgPSB0cnVlO1xuICAgIGIuZnVzZVRpbWVyID0gMC4wMTtcbiAgICBiLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2V4cGxvc2lvbicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxOCk7XG4gICAgdGhpcy5oaXRTdG9wVGltZXIgPSAwLjA3O1xuXG4gICAgLy8gRXhwbG9zaW9uIGZpcmViYWxsICsgc3BhcmtzXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZShiLngsIGIueSAtIDI2LCAyMCwgMHhmZjdiMDAsIDAuODUpLnNldERlcHRoKDkwMDApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgc2NhbGU6IDQuNSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25TcGFya3MoYi54LCBiLnkgLSAyOCwgMHhmZmI3MDMsIDIwKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKGIueCwgYi55IC0gMjgsIDB4ZmYzYjVjLCAxNCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChiLngsIGIueSAtIDgwLCAnQk9PTSEnLCAnI2ZmYjcwMycsICcxNnB4Jyk7XG5cbiAgICBmb3IgKGNvbnN0IGUgb2YgWy4uLnRoaXMuZW5lbWllc10pIHtcbiAgICAgIGlmIChlLnN0YXRlID09PSAna28nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGIueCwgYi55LCBlLngsIGUueSk7XG4gICAgICBpZiAoZGlzdCA8PSAxMzUpIHtcbiAgICAgICAgY29uc3QgZGlyID0gZS54ID49IGIueCA/IDEgOiAtMTtcbiAgICAgICAgdGhpcy5hcHBseURhbWFnZVRvRW5lbXkoZSwgNzAsIGRpciAqIDI4MCwgMjQwLCAnQkxBU1QhJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcERpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGIueCwgYi55LCB0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55KTtcbiAgICBpZiAocERpc3QgPD0gNjIpIHtcbiAgICAgIHRoaXMuZGFtYWdlUGxheWVyKDE0LCAodGhpcy5wbGF5ZXIueCA+PSBiLnggPyAxIDogLTEpICogMTgwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJhcnJlbHMoX2R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBCYXJyZWxzIHBlcnNpc3QgdmlzdWFsbHkgYXMgY2hhcnJlZCB3cmVja3Mgb25jZSBleHBsb2RlZFxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWZW50cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmVudHMpIHtcbiAgICAgIGlmICh2LmhpdENvb2xkb3duID4gMCkgdi5oaXRDb29sZG93biAtPSBkdDtcbiAgICAgIHYudGltZXIgLT0gZHQ7XG4gICAgICB2LnN0ZWFtUmVjdC5jbGVhcigpO1xuXG4gICAgICBpZiAodi5waGFzZSA9PT0gJ2lkbGUnKSB7XG4gICAgICAgIHYuc3ByaXRlLnNldEZyYW1lKDApO1xuICAgICAgICBpZiAodi50aW1lciA8PSAwKSB7XG4gICAgICAgICAgdi5waGFzZSA9ICd3YXJuaW5nJztcbiAgICAgICAgICB2LnRpbWVyID0gMS4yNTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh2LnBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgdi5zcHJpdGUuc2V0RnJhbWUoMSk7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDI1KTtcbiAgICAgICAgdi5zdGVhbVJlY3QuZmlsbFN0eWxlKDB4ZmZhYTMzLCAwLjM1ICogcHVsc2UpO1xuICAgICAgICB2LnN0ZWFtUmVjdC5maWxsRWxsaXBzZSh2LngsIHYueSAtIDQsIDQ4LCAxNik7XG4gICAgICAgIGlmICh2LnRpbWVyIDw9IDApIHtcbiAgICAgICAgICB2LnBoYXNlID0gJ2VydXB0JztcbiAgICAgICAgICB2LnRpbWVyID0gMS4yNTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnModi54IC0gdGhpcy5wbGF5ZXIueCkgPCAyODApIHtcbiAgICAgICAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3RlYW0nLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHYuc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICBjb25zdCBqZXRIID0gOTUgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wNSkgKiAxMjtcbiAgICAgICAgdi5zdGVhbVJlY3QuZmlsbFN0eWxlKDB4ZTBmYmZjLCAwLjcyKTtcbiAgICAgICAgdi5zdGVhbVJlY3QuZmlsbFJlY3Qodi54IC0gMTYsIHYueSAtIGpldEgsIDMyLCBqZXRIKTtcbiAgICAgICAgdi5zdGVhbVJlY3QuZmlsbFN0eWxlKDB4MDBlNWZmLCAwLjM1KTtcbiAgICAgICAgdi5zdGVhbVJlY3QuZmlsbFJlY3Qodi54IC0gMjIsIHYueSAtIGpldEggKiAwLjg1LCA0NCwgamV0SCAqIDAuODUpO1xuXG4gICAgICAgIGlmICh2LmhpdENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGUgb2YgWy4uLnRoaXMuZW5lbWllc10pIHtcbiAgICAgICAgICAgIGlmIChlLnN0YXRlID09PSAna28nKSBjb250aW51ZTtcbiAgICAgICAgICAgIGlmIChNYXRoLmFicyhlLnggLSB2LngpIDwgMzQgJiYgTWF0aC5hYnMoZS55IC0gdi55KSA8IDI2ICYmIGUueiA8IDUwKSB7XG4gICAgICAgICAgICAgIHYuaGl0Q29vbGRvd24gPSAwLjQ1O1xuICAgICAgICAgICAgICB0aGlzLmFwcGx5RGFtYWdlVG9FbmVteShlLCAyNCwgMCwgMjYwLCAnU1RFQU0hJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChcbiAgICAgICAgICAgIE1hdGguYWJzKHRoaXMucGxheWVyLnggLSB2LngpIDwgMzAgJiZcbiAgICAgICAgICAgIE1hdGguYWJzKHRoaXMucGxheWVyLnkgLSB2LnkpIDwgMjQgJiZcbiAgICAgICAgICAgIHRoaXMucGxheWVyLnogPCA0NVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgdi5oaXRDb29sZG93biA9IDAuNTU7XG4gICAgICAgICAgICB0aGlzLmRhbWFnZVBsYXllcigxMCwgLXRoaXMucGxheWVyLmZhY2luZyAqIDEyMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHYudGltZXIgPD0gMCkge1xuICAgICAgICAgIHYucGhhc2UgPSAnaWRsZSc7XG4gICAgICAgICAgdi50aW1lciA9IDMuMjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QaWNrdXAodHlwZTogUGlja3VwVHlwZSwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKHgsIHksIDM2LCAxMiwgMHgwMDAwMDAsIDAuNSkuc2V0RGVwdGgoeSAtIDEpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHgsIHkgLSAxNCwgJ2phY2tldF91cGdyYWRlJywgdHlwZSA9PT0gJ3Bvd2VyX2phY2tldCcgPyAwIDogMSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoMC4xNilcbiAgICAgIC5zZXREZXB0aCh5KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5IC0gNDgsIHR5cGUgPT09ICdwb3dlcl9qYWNrZXQnID8gJ1BPV0VSIEpBQ0tFVCcgOiAnRkxVUlJZIEdFQVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHR5cGUgPT09ICdwb3dlcl9qYWNrZXQnID8gJyNmZmI3MDMnIDogJyMwMGU1ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKHkgKyAyKTtcblxuICAgIHRoaXMucGlja3Vwcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgdHlwZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgYm9iUGhhc2U6IDAsXG4gICAgICBzcHJpdGUsXG4gICAgICBzaGFkb3csXG4gICAgICBsYWJlbCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGlja3VwcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGlja3Vwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcGsgPSB0aGlzLnBpY2t1cHNbaV07XG4gICAgICBway5ib2JQaGFzZSArPSBkdCAqIDQ7XG4gICAgICBway5zcHJpdGUueSA9IHBrLnkgLSAxOCArIE1hdGguc2luKHBrLmJvYlBoYXNlKSAqIDU7XG5cbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIHBrLngsIHBrLnkpO1xuICAgICAgaWYgKGRpc3QgPCA0NCkge1xuICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3BpY2t1cCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgICBpZiAocGsudHlwZSA9PT0gJ3Bvd2VyX2phY2tldCcpIHtcbiAgICAgICAgICB0aGlzLnBsYXllci5wb3dlckxldmVsKys7XG4gICAgICAgICAgdGhpcy5wbGF5ZXIuaHAgPSBNYXRoLm1pbih0aGlzLnBsYXllci5tYXhIcCwgdGhpcy5wbGF5ZXIuaHAgKyAzMCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChway54LCBway55IC0gNjAsICdQT1dFUiBVUCEgKzM1JSBETUcnLCAnI2ZmYjcwMycsICcxMnB4Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXIuZmx1cnJ5TGV2ZWwrKztcbiAgICAgICAgICB0aGlzLnBsYXllci5ocCA9IE1hdGgubWluKHRoaXMucGxheWVyLm1heEhwLCB0aGlzLnBsYXllci5ocCArIDI1KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBrLngsIHBrLnkgLSA2MCwgJ0ZMVVJSWSBFWFRFTkRFRCEnLCAnIzAwZTVmZicsICcxMnB4Jyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hZGRTY29yZSgxNTApO1xuICAgICAgICBway5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICBway5zaGFkb3cuZGVzdHJveSgpO1xuICAgICAgICBway5sYWJlbC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucGlja3Vwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFBbmRQYXJhbGxheChfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRlc2lyZWRDYW1YID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXIueCAtIEdBTUVfV0lEVEggKiAwLjM4LCB0aGlzLmNhbU1pblgsIHRoaXMuY2FtTWF4WCk7XG4gICAgdGhpcy5jYW1YID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY2FtWCwgZGVzaXJlZENhbVgsIDAuMTQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSB0aGlzLmNhbVg7XG5cbiAgICB0aGlzLnNreWxpbmUudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtWCAqIDAuMTY7XG4gICAgdGhpcy5idWlsZGluZ3MudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtWCAqIDAuNTU7XG4gICAgdGhpcy5zdHJlZXQudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtWCAqIDEuMDtcblxuICAgIGlmICh0aGlzLmdvQXJyb3dUZXh0LnZpc2libGUpIHtcbiAgICAgIHRoaXMuZ29BcnJvd1RleHQuc2V0QWxwaGEoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDEyKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGRTY29yZShwb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb21ib0FuZEh1ZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tYm8gPiAwKSB7XG4gICAgICB0aGlzLmNvbWJvVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5jb21ib1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgaHBQY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllci5ocCAvIHRoaXMucGxheWVyLm1heEhwLCAwLCAxKTtcbiAgICB0aGlzLmhwRmlsbC5zZXRTaXplKDE3NCAqIGhwUGN0LCAxMik7XG4gICAgdGhpcy5ocEZpbGwuc2V0RmlsbFN0eWxlKGhwUGN0ID4gMC4zNSA/IDB4MDBlNWZmIDogMHhmZjNiNWMpO1xuICAgIHRoaXMuaHBUZXh0LnNldFRleHQoYCR7dGhpcy5wbGF5ZXIuaHB9LyR7dGhpcy5wbGF5ZXIubWF4SHB9YCk7XG5cbiAgICB0aGlzLnVwZ3JhZGVUZXh0LnNldFRleHQoYFBXUiBMVi4ke3RoaXMucGxheWVyLnBvd2VyTGV2ZWx9ICBcdTIwMjIgIEZMUiBMVi4ke3RoaXMucGxheWVyLmZsdXJyeUxldmVsfWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7U3RyaW5nKHRoaXMuc2NvcmUpLnBhZFN0YXJ0KDYsICcwJyl9YCk7XG5cbiAgICBjb25zdCB3YXZlRGlzcGxheSA9IE1hdGgubWluKFdBVkVTLmxlbmd0aCwgdGhpcy5jdXJyZW50V2F2ZUlkeCArIDEpO1xuICAgIHRoaXMuYmxvY2tXYXZlVGV4dC5zZXRUZXh0KGBCTEsgJHt0aGlzLmN1cnJlbnRCbG9ja30vJHtUT1RBTF9CTE9DS1N9IFx1MjAyMiBXViAke3dhdmVEaXNwbGF5fS8ke1dBVkVTLmxlbmd0aH1gKTtcblxuICAgIGlmICh0aGlzLmNvbWJvID49IDIpIHtcbiAgICAgIHRoaXMuY29tYm9UZXh0LnNldFRleHQoYCR7dGhpcy5jb21ib30gSElUYCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuY29tYm9TdWJUZXh0LnNldFRleHQoJ0NPTUJPIScpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29tYm9UZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jb21ib1N1YlRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYm9zc1NwYXduZWQgJiYgdGhpcy5ib3NzRW50aXR5KSB7XG4gICAgICB0aGlzLmJvc3NIdWRHcm91cC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgY29uc3QgYlBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYm9zc0VudGl0eS5ocCAvIHRoaXMuYm9zc0VudGl0eS5tYXhIcCwgMCwgMSk7XG4gICAgICB0aGlzLmJvc3NIcEZpbGwuc2V0U2l6ZSgyNTAgKiBiUGN0LCAxMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYm9zc0h1ZEdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDE4LCA2Mik7XG4gICAgICBjb25zdCBzcGFyayA9IHRoaXMuYWRkLnJlY3RhbmdsZSh4LCB5LCA1LCA1LCBjb2xvcikuc2V0RGVwdGgoOTAwMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcGFyayxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigxNDAsIDI2MCksXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwYXJrLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EdXN0UHVmZih4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE2LCAxNiksIHkgLSAyLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMsIDYpLCAweDhlY2FlNiwgMC40NSlcbiAgICAgICAgLnNldERlcHRoKHkgLSAxKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICAgIHg6IHB1ZmYueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgIHk6IHB1ZmYueSAtIFBoYXNlci5NYXRoLkJldHdlZW4oNiwgMTYpLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZywgc2l6ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZVggPSBQaGFzZXIuTWF0aC5DbGFtcCh4LCB0aGlzLmNhbVggKyA4MiwgdGhpcy5jYW1YICsgR0FNRV9XSURUSCAtIDgyKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2FmZVgsIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogc2l6ZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwOTBhMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOTIwMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcihtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRUZXh0KG1zZykuc2V0Q29sb3IoY29sb3IpLnNldEFscGhhKDEpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYmFubmVyVGV4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmFubmVyVGV4dCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZGVsYXk6IDE0MDAsXG4gICAgICBkdXJhdGlvbjogNTAwLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5iYW5uZXJUZXh0LnNldFZpc2libGUoZmFsc2UpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSAhZ2xvYmFsU2F2ZURhdGEubXV0ZWQ7XG4gICAgc2V0R2xvYmFsU2F2ZURhdGEoeyAuLi5nbG9iYWxTYXZlRGF0YSwgbXV0ZWQ6IG5leHQgfSk7XG4gICAgQXVkaW9NYW5hZ2VyLnNldE11dGVkKG5leHQsIHRoaXMpO1xuICAgIHRoaXMubXV0ZUljb25UZXh0LnNldFRleHQobmV4dCA/ICdYJyA6ICdcdTI2NkEnKTtcbiAgICB0aGlzLm11dGVJY29uVGV4dC5zZXRDb2xvcihuZXh0ID8gJyNmZjZiNmInIDogJyNmZmI3MDMnKTtcbiAgICB0aGlzLnBhdXNlTXV0ZUJ0bkxhYmVsPy5zZXRUZXh0KGBBVURJTzogJHtuZXh0ID8gJ01VVEVEJyA6ICdPTid9YCk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKGdsb2JhbFNhdmVEYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGF1c2VkJztcbiAgICAgIHNldFRvdWNoR2FtZXBhZEdhbWVwbGF5KGZhbHNlKTtcbiAgICAgIHRoaXMub3BlblBhdXNlTW9kYWwoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwYXVzZWQnKSB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICBzZXRUb3VjaEdhbWVwYWRHYW1lcGxheSh0cnVlKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUhlYWRNb2RlTGl2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0OiBIZWFkTW9kZSA9IGdsb2JhbFNhdmVEYXRhLmhlYWRNb2RlID09PSAnbm9ybWFsJyA/ICdiaWcnIDogJ25vcm1hbCc7XG4gICAgc2V0R2xvYmFsU2F2ZURhdGEoeyAuLi5nbG9iYWxTYXZlRGF0YSwgaGVhZE1vZGU6IG5leHQgfSk7XG4gICAgdGhpcy5zeW5jUGxheWVySGVhZEFwcGVhcmFuY2UoKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICB0aGlzLnN5bmNFbmVteUhlYWRBcHBlYXJhbmNlKGUpO1xuICAgIH1cbiAgICB0aGlzLnBhdXNlSGVhZEJ0bkxhYmVsPy5zZXRUZXh0KGBIRUFEIFNJWkU6ICR7bmV4dCA9PT0gJ2JpZycgPyAnQklHIEhFQUQnIDogJ05PUk1BTCd9YCk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKGdsb2JhbFNhdmVEYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZUVuZW15RmFjZXNMaXZlKCk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IEVORU1ZX0ZBQ0VfT1JERVIuaW5kZXhPZihnbG9iYWxTYXZlRGF0YS5lbmVteUZhY2VNb2RlKTtcbiAgICBjb25zdCBuZXh0OiBFbmVteUZhY2VNb2RlID0gRU5FTVlfRkFDRV9PUkRFUlsoaWR4ICsgMSkgJSBFTkVNWV9GQUNFX09SREVSLmxlbmd0aF07XG4gICAgc2V0R2xvYmFsU2F2ZURhdGEoeyAuLi5nbG9iYWxTYXZlRGF0YSwgZW5lbXlGYWNlTW9kZTogbmV4dCB9KTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICB0aGlzLnN5bmNFbmVteUhlYWRBcHBlYXJhbmNlKGUpO1xuICAgIH1cbiAgICB0aGlzLnBhdXNlRmFjZUJ0bkxhYmVsPy5zZXRUZXh0KGBFTkVNSUVTOiAke0VORU1ZX0ZBQ0VfTEFCRUxTW25leHRdfWApO1xuICAgIHBlcnNpc3RTYXZlRGF0YShnbG9iYWxTYXZlRGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblBhdXNlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKEdBTUVfV0lEVEggLyAyLCBHQU1FX0hFSUdIVCAvIDIsIEdBTUVfV0lEVEgsIEdBTUVfSEVJR0hULCAweDA1MDcxMSwgMC43Mik7XG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDBiMGUxZiwgMC45Nik7XG4gICAgcGFuZWwubGluZVN0eWxlKDMsIDB4MDBlNWZmLCAxKTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoNDIsIDE4NSwgR0FNRV9XSURUSCAtIDg0LCA0MTAsIDgpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KDQyLCAxODUsIEdBTUVfV0lEVEggLSA4NCwgNDEwLCA4KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KEdBTUVfV0lEVEggLyAyLCAyMjQsICdQQVVTRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjcwMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2RpbSwgcGFuZWwsIHRpdGxlXSk7XG5cbiAgICB0aGlzLmFkZE1vZGFsQnV0dG9uKEdBTUVfV0lEVEggLyAyLCAyODYsIDI2MCwgNDQsICdSRVNVTUUnLCAweGZmN2IwMCwgMHhmZmI3MDMsICcjMDkwYTE0JywgKCkgPT4ge1xuICAgICAgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZUhlYWRCdG5MYWJlbCA9IHRoaXMuYWRkTW9kYWxCdXR0b24oXG4gICAgICBHQU1FX1dJRFRIIC8gMixcbiAgICAgIDM0NCxcbiAgICAgIDI5MCxcbiAgICAgIDQwLFxuICAgICAgYEhFQUQgU0laRTogJHtnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSA9PT0gJ2JpZycgPyAnQklHIEhFQUQnIDogJ05PUk1BTCd9YCxcbiAgICAgIDB4MTYyMDNkLFxuICAgICAgMHgwMGU1ZmYsXG4gICAgICAnI2ZmZmZmZicsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZUhlYWRNb2RlTGl2ZSgpLFxuICAgICk7XG5cbiAgICB0aGlzLnBhdXNlRmFjZUJ0bkxhYmVsID0gdGhpcy5hZGRNb2RhbEJ1dHRvbihcbiAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgMzk2LFxuICAgICAgMjkwLFxuICAgICAgNDAsXG4gICAgICBgRU5FTUlFUzogJHtFTkVNWV9GQUNFX0xBQkVMU1tnbG9iYWxTYXZlRGF0YS5lbmVteUZhY2VNb2RlXX1gLFxuICAgICAgMHgxYjE3MzgsXG4gICAgICAweGZmNWQ4ZixcbiAgICAgICcjZmZmZmZmJyxcbiAgICAgICgpID0+IHRoaXMuY3ljbGVFbmVteUZhY2VzTGl2ZSgpLFxuICAgICk7XG5cbiAgICB0aGlzLnBhdXNlTXV0ZUJ0bkxhYmVsID0gdGhpcy5hZGRNb2RhbEJ1dHRvbihcbiAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgNDQ4LFxuICAgICAgMjQwLFxuICAgICAgMzgsXG4gICAgICBgQVVESU86ICR7Z2xvYmFsU2F2ZURhdGEubXV0ZWQgPyAnTVVURUQnIDogJ09OJ31gLFxuICAgICAgMHgxNDE4MjgsXG4gICAgICAweDhlY2FlNixcbiAgICAgICcjZTBmYmZjJyxcbiAgICAgICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICk7XG5cbiAgICB0aGlzLmFkZE1vZGFsQnV0dG9uKFxuICAgICAgR0FNRV9XSURUSCAvIDIsXG4gICAgICA1MTIsXG4gICAgICAyNDAsXG4gICAgICA0MCxcbiAgICAgICdUSVRMRSBTQ1JFRU4nLFxuICAgICAgMHgyYjEwMjAsXG4gICAgICAweGZmM2I1YyxcbiAgICAgICcjZmZmZmZmJyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3NOb3coKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbmRSdW4ob3V0Y29tZTogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndmljdG9yeScgfHwgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSBvdXRjb21lO1xuICAgIHNldFRvdWNoR2FtZXBhZEdhbWVwbGF5KGZhbHNlKTtcbiAgICB0aGlzLnNhdmVQcm9ncmVzc05vdygpO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKEdBTUVfV0lEVEggLyAyLCBHQU1FX0hFSUdIVCAvIDIsIEdBTUVfV0lEVEgsIEdBTUVfSEVJR0hULCAweDA1MDcxMSwgMC43OCk7XG4gICAgY29uc3QgYm9yZGVyQ29sID0gb3V0Y29tZSA9PT0gJ3ZpY3RvcnknID8gMHhmZmI3MDMgOiAweGZmM2I1YztcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwYjBlMWYsIDAuOTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCBib3JkZXJDb2wsIDEpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgzMCwgMTU1LCBHQU1FX1dJRFRIIC0gNjAsIDQ3MCwgOCk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoMzAsIDE1NSwgR0FNRV9XSURUSCAtIDYwLCA0NzAsIDgpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChHQU1FX1dJRFRIIC8gMiwgMjA2LCBvdXRjb21lID09PSAndmljdG9yeScgPyAnVklDVE9SWSEnIDogJ0tOT0NLRUQgT1VUIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IG91dGNvbWUgPT09ICd2aWN0b3J5JyA/ICcyNHB4JyA6ICcyMXB4JyxcbiAgICAgICAgY29sb3I6IG91dGNvbWUgPT09ICd2aWN0b3J5JyA/ICcjZmZiNzAzJyA6ICcjZmYzYjVjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgICAyNDQsXG4gICAgICAgIG91dGNvbWUgPT09ICd2aWN0b3J5JyA/ICdUSEUgU1RSRUVUUyBBUkUgU0FGRSBBR0FJTiEnIDogJ1RIRSBTWU5ESUNBVEUgVE9PSyBUSEUgQkxPQ0snLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyM4ZWNhZTYnLFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHNSb3dzID0gW1xuICAgICAgWydGSU5BTCBTQ09SRScsIFN0cmluZyh0aGlzLnNjb3JlKS5wYWRTdGFydCg2LCAnMCcpLCAnI2ZmYjcwMyddLFxuICAgICAgWydNQVggQ09NQk8nLCBgJHt0aGlzLm1heENvbWJvfSBISVRgLCAnIzAwZTVmZiddLFxuICAgICAgWydDUklNSU5BTFMgS08nLCBTdHJpbmcodGhpcy5ydW5LT3MpLCAnI2ZmZmZmZiddLFxuICAgICAgWydDT1VOVEVSIEtPcycsIFN0cmluZyh0aGlzLnJ1bkNvdW50ZXJLT3MpLCAnI2ZmNWQ4ZiddLFxuICAgICAgWydCRVNUIFNDT1JFJywgU3RyaW5nKGdsb2JhbFNhdmVEYXRhLmJlc3RTY29yZSkucGFkU3RhcnQoNiwgJzAnKSwgJyNmZmQxNjYnXSxcbiAgICBdO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2RpbSwgcGFuZWwsIGhlYWRpbmcsIHN1Yl0pO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0c1Jvd3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJ5ID0gMjkwICsgaSAqIDM0O1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGQudGV4dCg2NCwgcnksIHN0YXRzUm93c1tpXVswXSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjYjhjNGUwJyxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoR0FNRV9XSURUSCAtIDY0LCByeSwgc3RhdHNSb3dzW2ldWzFdLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiBzdGF0c1Jvd3NbaV1bMl0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbbGJsLCB2YWxdKTtcbiAgICB9XG5cbiAgICB0aGlzLmFkZE1vZGFsQnV0dG9uKFxuICAgICAgR0FNRV9XSURUSCAvIDIsXG4gICAgICA0OTIsXG4gICAgICAyNzAsXG4gICAgICA0OCxcbiAgICAgICdQTEFZIEFHQUlOJyxcbiAgICAgIDB4ZmY3YjAwLFxuICAgICAgMHhmZmI3MDMsXG4gICAgICAnIzA5MGExNCcsXG4gICAgICAoKSA9PiB0aGlzLnNjZW5lLnJlc3RhcnQoKSxcbiAgICApO1xuXG4gICAgdGhpcy5hZGRNb2RhbEJ1dHRvbihcbiAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgNTU2LFxuICAgICAgMjcwLFxuICAgICAgNDIsXG4gICAgICAnVElUTEUgU0NSRUVOJyxcbiAgICAgIDB4MTYyMDNkLFxuICAgICAgMHgwMGU1ZmYsXG4gICAgICAnI2ZmZmZmZicsXG4gICAgICAoKSA9PiB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyksXG4gICAgKTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGFkZE1vZGFsQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh4LCB5LCB3LCBoLCBmaWxsQ29sb3IsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgYm9yZGVyQ29sb3IpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGJnLnNldEZpbGxTdHlsZShib3JkZXJDb2xvciwgMSk7XG4gICAgICBpZiAodGV4dENvbG9yID09PSAnI2ZmZmZmZicpIGxhYmVsLnNldENvbG9yKCcjMDkwYTE0Jyk7XG4gICAgfSk7XG4gICAgYmcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBiZy5zZXRGaWxsU3R5bGUoZmlsbENvbG9yLCAwLjk2KTtcbiAgICAgIGxhYmVsLnNldENvbG9yKHRleHRDb2xvcik7XG4gICAgfSk7XG4gICAgYmcub24oJ3BvaW50ZXJkb3duJywgKFxuICAgICAgX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLFxuICAgICAgX2x4OiBudW1iZXIsXG4gICAgICBfbHk6IG51bWJlcixcbiAgICAgIGV2ZW50OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhLFxuICAgICkgPT4ge1xuICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJyk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgcmV0dXJuIGxhYmVsO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVNuYXBzaG90KCkge1xuICAgIGNvbnN0IHVuc2F2ZWRLT3MgPSBNYXRoLm1heCgwLCB0aGlzLnJ1bktPcyAtIHRoaXMuc2F2ZWRSdW5LT3MpO1xuICAgIHJldHVybiB7XG4gICAgICAuLi5nbG9iYWxTYXZlRGF0YSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgoZ2xvYmFsU2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG1heENvbWJvOiBNYXRoLm1heChnbG9iYWxTYXZlRGF0YS5tYXhDb21ibywgdGhpcy5tYXhDb21ibyksXG4gICAgICBsaWZldGltZUtPczogZ2xvYmFsU2F2ZURhdGEubGlmZXRpbWVLT3MgKyB1bnNhdmVkS09zLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzc05vdygpOiB2b2lkIHtcbiAgICBjb25zdCB1cGRhdGVkID0gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpO1xuICAgIHRoaXMuc2F2ZWRSdW5LT3MgPSB0aGlzLnJ1bktPcztcbiAgICBzZXRHbG9iYWxTYXZlRGF0YSh1cGRhdGVkKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodXBkYXRlZCkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB1bnNhdmVkS09zID0gTWF0aC5tYXgoMCwgdGhpcy5ydW5LT3MgLSB0aGlzLnNhdmVkUnVuS09zKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiB0aGlzLnBsYXllci5ocCA+IDAgPyAxIDogMCxcbiAgICAgICAgaHA6IHRoaXMucGxheWVyLmhwLFxuICAgICAgICBtYXhIcDogdGhpcy5wbGF5ZXIubWF4SHAsXG4gICAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgICBtYXhDb21ibzogdGhpcy5tYXhDb21ibyxcbiAgICAgICAgYmxvY2s6IHRoaXMuY3VycmVudEJsb2NrLFxuICAgICAgICB3YXZlOiBNYXRoLm1pbihXQVZFUy5sZW5ndGgsIHRoaXMuY3VycmVudFdhdmVJZHggKyAxKSxcbiAgICAgICAgZW5lbWllc0FsaXZlOiB0aGlzLmVuZW1pZXMuZmlsdGVyKChlKSA9PiBlLnN0YXRlICE9PSAna28nKS5sZW5ndGgsXG4gICAgICAgIGhlYWRNb2RlOiBnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSxcbiAgICAgICAgZW5lbXlGYWNlTW9kZTogZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllci54KSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyLnkpLFxuICAgICAgICAgIHo6IE1hdGgucm91bmQodGhpcy5wbGF5ZXIueiksXG4gICAgICAgICAgZmFjaW5nOiB0aGlzLnBsYXllci5mYWNpbmcsXG4gICAgICAgICAgc3RhdGU6IHRoaXMucGxheWVyLnN0YXRlLFxuICAgICAgICAgIHBvd2VyTGV2ZWw6IHRoaXMucGxheWVyLnBvd2VyTGV2ZWwsXG4gICAgICAgICAgZmx1cnJ5TGV2ZWw6IHRoaXMucGxheWVyLmZsdXJyeUxldmVsLFxuICAgICAgICB9LFxuICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KGdsb2JhbFNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgIGxpZmV0aW1lS09zOiBnbG9iYWxTYXZlRGF0YS5saWZldGltZUtPcyArIHVuc2F2ZWRLT3MsXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgICAgdGhpcy5zaW1BY2N1bSArPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgICAgd2hpbGUgKHRoaXMuc2ltQWNjdW0gPj0gc3RlcCkge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcCk7XG4gICAgICAgICAgdGhpcy5zaW1BY2N1bSAtPSBzdGVwO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BhdXNlZCcpIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVIZWFkTW9kZTogKCkgPT4gdGhpcy50b2dnbGVIZWFkTW9kZUxpdmUoKSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgRU5FTVlfRkFDRV9MQUJFTFMsXG4gIEVORU1ZX0ZBQ0VfT1JERVIsXG4gIEdBTUVfSEVJR0hULFxuICBHQU1FX1dJRFRILFxuICBIRUFEX0ZSQU1FX01BUCxcbiAgSEVST19IRUFEX0ZSQU1FLFxuICBIRVJPX1NDQUxFLFxuICBQVU5LX1NDQUxFLFxuICBTVFJFRVRfQ1VSQl9ZLFxufSBmcm9tICcuLi9jb25zdGFudHMnO1xuaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhLCBzZXRUb3VjaEdhbWVwYWRHYW1lcGxheSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgRW5lbXlGYWNlTW9kZSwgSGVhZE1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnbG9iYWxTYXZlRGF0YSwgc2V0R2xvYmFsU2F2ZURhdGEgfSBmcm9tICcuL0Jvb3RTY2VuZSc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBza3lsaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYnVpbGRpbmdzITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RyZWV0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG5cbiAgcHJpdmF0ZSBoZXJvUHJldmlldyE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgaGVyb0hlYWRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBlbmVteVByZXZpZXchOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGVuZW15SGVhZE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIHByaXZhdGUgaGVhZEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmFjZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJldmlld0ZhY2VJbmRleCA9IDA7XG4gIHByaXZhdGUgZmFjZUN5Y2xlVGltZXIgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgc2V0VG91Y2hHYW1lcGFkR2FtZXBsYXkoZmFsc2UpO1xuXG4gICAgLy8gMS4gTGl2ZSBhbmltYXRlZCBuaWdodCBzdHJlZXQgYmFja2Ryb3BcbiAgICB0aGlzLnNreWxpbmUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgR0FNRV9XSURUSCwgNDcwLCAnYmdfc2t5bGluZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuNDUsIDAuNDUpO1xuXG4gICAgdGhpcy5idWlsZGluZ3MgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgU1RSRUVUX0NVUkJfWSArIDgsIEdBTUVfV0lEVEgsIDQzMCwgJ2JnX2J1aWxkaW5ncycpXG4gICAgICAuc2V0T3JpZ2luKDAsIDEpXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuNDIsIDAuNDIpO1xuXG4gICAgdGhpcy5zdHJlZXQgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgU1RSRUVUX0NVUkJfWSAtIDIsIEdBTUVfV0lEVEgsIEdBTUVfSEVJR0hUIC0gU1RSRUVUX0NVUkJfWSArIDIsICdiZ19zdHJlZXQnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjM0LCAwLjM0KTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGdyYWRpZW50IHNjcmltIGF0IHRvcCBmb3IgdGl0bGUgY2xhcml0eVxuICAgIGNvbnN0IHRvcEdyYWQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRvcEdyYWQuZmlsbEdyYWRpZW50U3R5bGUoMHgwNjA4MTQsIDB4MDYwODE0LCAweDA2MDgxNCwgMHgwNjA4MTQsIDAuODIsIDAuODIsIDAuMCwgMC4wKTtcbiAgICB0b3BHcmFkLmZpbGxSZWN0KDAsIDAsIEdBTUVfV0lEVEgsIDI0MCk7XG5cbiAgICAvLyBXYXJtIHN0cmVldGxhbXAgZ2xvdyBwb29sc1xuICAgIGZvciAoY29uc3QgbHggb2YgWzkwLCAyNDAsIDM4NV0pIHtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKGx4LCA1MTUsIDExMCwgMzgsIDB4ZmZhYTMzLCAwLjE0KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgfVxuXG4gICAgLy8gMi4gTGl2ZSBjaGFyYWN0ZXIgcHJldmlldyBvbiB0aGUgc3RyZWV0IChzaG93cyBIZWFkIE1vZGUgJiBFbmVteSBGYWNlIGxpdmUhKVxuICAgIGNvbnN0IHN0YWdlWSA9IDY2ODtcbiAgICB0aGlzLmFkZC5lbGxpcHNlKDE1NSwgc3RhZ2VZLCA2NCwgMTgsIDB4MDAwMDAwLCAwLjU1KTtcbiAgICB0aGlzLmFkZC5lbGxpcHNlKDI5NSwgc3RhZ2VZLCA2NCwgMTgsIDB4MDAwMDAwLCAwLjU1KTtcblxuICAgIHRoaXMuaGVyb1ByZXZpZXcgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgxNTUsIHN0YWdlWSwgJ2hlcm9fd2FsaycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRTY2FsZShIRVJPX1NDQUxFKTtcbiAgICB0aGlzLmhlcm9QcmV2aWV3LnBsYXkoJ2hlcm9fd2Fsa19sb29wJyk7XG5cbiAgICB0aGlzLmhlcm9IZWFkT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDE1NSwgc3RhZ2VZIC0gOTYsICdoZWFkc19zaGVldCcsIEhFUk9fSEVBRF9GUkFNRSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg4KTtcblxuICAgIHRoaXMuZW5lbXlQcmV2aWV3ID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMjk1LCBzdGFnZVksICdwdW5rX3dhbGsnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoUFVOS19TQ0FMRSlcbiAgICAgIC5zZXRGbGlwWCh0cnVlKTtcbiAgICB0aGlzLmVuZW15UHJldmlldy5wbGF5KCdwdW5rX3dhbGtfbG9vcCcpO1xuXG4gICAgdGhpcy5lbmVteUhlYWRPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMjk1LCBzdGFnZVkgLSA5NSwgJ2hlYWRzX3NoZWV0JywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg4KVxuICAgICAgLnNldEZsaXBYKHRydWUpO1xuXG4gICAgdGhpcy5yZWZyZXNoUHJldmlld0hlYWRzKCk7XG5cbiAgICAvLyAzLiBUaXRsZSBIZWFkZXJcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoR0FNRV9XSURUSCAvIDIsIDU0LCAnT05FIFNUUk9LRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiNzAzJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoR0FNRV9XSURUSCAvIDIsIDk2LCAnU1RSSUtFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzM4cHgnLFxuICAgICAgICBjb2xvcjogJyMwMGU1ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA5LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChHQU1FX1dJRFRIIC8gMiwgMTM0LCAnTUlETklHSFQgU1RSRUVUIEJSQVdMRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA0LiBTYXZlZCBSZWNvcmRzIFBhbmVsIChCZXN0IFNjb3JlLCBNYXggQ29tYm8sIExpZmV0aW1lIEtPcylcbiAgICBjb25zdCBzdGF0c0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzdGF0c0JnLmZpbGxTdHlsZSgweDBiMGUxZCwgMC45KTtcbiAgICBzdGF0c0JnLmxpbmVTdHlsZSgyLCAweDAwZTVmZiwgMC44KTtcbiAgICBzdGF0c0JnLmZpbGxSb3VuZGVkUmVjdCgyMCwgMTU0LCBHQU1FX1dJRFRIIC0gNDAsIDc2LCA2KTtcbiAgICBzdGF0c0JnLnN0cm9rZVJvdW5kZWRSZWN0KDIwLCAxNTQsIEdBTUVfV0lEVEggLSA0MCwgNzYsIDYpO1xuXG4gICAgY29uc3QgY29sWCA9IFs5MCwgMjI1LCAzNjBdO1xuICAgIGNvbnN0IGxhYmVscyA9IFsnQkVTVCBTQ09SRScsICdNQVggQ09NQk8nLCAnTElGRVRJTUUgS09zJ107XG4gICAgY29uc3QgdmFsdWVzID0gW1xuICAgICAgU3RyaW5nKGdsb2JhbFNhdmVEYXRhLmJlc3RTY29yZSkucGFkU3RhcnQoNiwgJzAnKSxcbiAgICAgIGAke2dsb2JhbFNhdmVEYXRhLm1heENvbWJvfSBISVRgLFxuICAgICAgU3RyaW5nKGdsb2JhbFNhdmVEYXRhLmxpZmV0aW1lS09zKSxcbiAgICBdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNvbFhbaV0sIDE3MywgbGFiZWxzW2ldLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM4ZWNhZTYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNvbFhbaV0sIDIwMywgdmFsdWVzW2ldLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiBpID09PSAwID8gJyNmZmI3MDMnIDogaSA9PT0gMSA/ICcjMDBlNWZmJyA6ICcjZmY2YjZiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIH1cblxuICAgIC8vIDUuIFByaW1hcnkgUExBWSBDVEFcbiAgICB0aGlzLmNyZWF0ZUFyY2FkZUJ1dHRvbihcbiAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgMjc2LFxuICAgICAgMjgwLFxuICAgICAgNTQsXG4gICAgICAnUExBWScsXG4gICAgICAweGZmN2IwMCxcbiAgICAgIDB4ZmZiNzAzLFxuICAgICAgJyMwOTBhMTQnLFxuICAgICAgJzIycHgnLFxuICAgICAgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICApO1xuXG4gICAgLy8gNi4gTm9ybWFsIC8gQmlnIEhlYWQgVG9nZ2xlICsgU3dhcHBhYmxlIEVuZW15IEZhY2VzIFNlbGVjdG9yICsgU291bmQgVG9nZ2xlXG4gICAgdGhpcy5oZWFkQnRuTGFiZWwgPSB0aGlzLmNyZWF0ZUFyY2FkZUJ1dHRvbihcbiAgICAgIEdBTUVfV0lEVEggLyAyLFxuICAgICAgMzQ0LFxuICAgICAgMzIwLFxuICAgICAgNDAsXG4gICAgICB0aGlzLmdldEhlYWRCdG5UZXh0KCksXG4gICAgICAweDE2MjAzZCxcbiAgICAgIDB4MDBlNWZmLFxuICAgICAgJyNmZmZmZmYnLFxuICAgICAgJzE0cHgnLFxuICAgICAgKCkgPT4gdGhpcy50b2dnbGVIZWFkTW9kZSgpLFxuICAgICk7XG5cbiAgICB0aGlzLmZhY2VCdG5MYWJlbCA9IHRoaXMuY3JlYXRlQXJjYWRlQnV0dG9uKFxuICAgICAgR0FNRV9XSURUSCAvIDIsXG4gICAgICAzOTQsXG4gICAgICAzMjAsXG4gICAgICA0MCxcbiAgICAgIHRoaXMuZ2V0RmFjZUJ0blRleHQoKSxcbiAgICAgIDB4MWIxNzM4LFxuICAgICAgMHhmZjVkOGYsXG4gICAgICAnI2ZmZmZmZicsXG4gICAgICAnMTRweCcsXG4gICAgICAoKSA9PiB0aGlzLmN5Y2xlRW5lbXlGYWNlcygpLFxuICAgICk7XG5cbiAgICB0aGlzLm11dGVCdG5MYWJlbCA9IHRoaXMuY3JlYXRlQXJjYWRlQnV0dG9uKFxuICAgICAgR0FNRV9XSURUSCAvIDIsXG4gICAgICA0NDQsXG4gICAgICAyMTAsXG4gICAgICAzNixcbiAgICAgIHRoaXMuZ2V0TXV0ZUJ0blRleHQoKSxcbiAgICAgIDB4MTQxODI4LFxuICAgICAgMHg4ZWNhZTYsXG4gICAgICAnI2UwZmJmYycsXG4gICAgICAnMTNweCcsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICApO1xuXG4gICAgLy8gNy4gQm90dG9tIENvbnRyb2xzIFN0cmlwIChsZWdpYmxlIGRhcmsgcGxhdGUpXG4gICAgY29uc3QgaGVscEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBoZWxwQmcuZmlsbFN0eWxlKDB4MDkwYjE2LCAwLjkpO1xuICAgIGhlbHBCZy5saW5lU3R5bGUoMiwgMHhmZmI3MDMsIDAuNTUpO1xuICAgIGhlbHBCZy5maWxsUm91bmRlZFJlY3QoMTQsIDcwMCwgR0FNRV9XSURUSCAtIDI4LCA4NCwgNik7XG4gICAgaGVscEJnLnN0cm9rZVJvdW5kZWRSZWN0KDE0LCA3MDAsIEdBTUVfV0lEVEggLSAyOCwgODQsIDYpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KEdBTUVfV0lEVEggLyAyLCA3MjIsICdXQVNEL0FSUk9XUzogTU9WRSAgXHUyMDIyICBTUEFDRTogSlVNUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGY5ZmEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChHQU1FX1dJRFRIIC8gMiwgNzQ0LCAnSi9aL0NMSUNLOiBTVFJJS0UgKEZBUi9NSUQvQ0xPU0UpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjcwMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KEdBTUVfV0lEVEggLyAyLCA3NjYsICdUQVA6IEZMVVJSWSBcdTIwMjIgSE9MRDogMlggQ0hBUkdFL0dSQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDBlNWZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgb24gdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5zeW5jV2luZG93R2FtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBcmNhZGVCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIGZvbnRTaXplOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKGhvdmVyID8gYm9yZGVyQ29sb3IgOiBmaWxsQ29sb3IsIDAuOTYpO1xuICAgICAgYmcubGluZVN0eWxlKDMsIGhvdmVyID8gMHhmZmZmZmYgOiBib3JkZXJDb2xvciwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDYpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDYpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRTaXplID09PSAnMjJweCcgPyAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnIDogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxdKTtcbiAgICBjb250YWluZXIuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXcodHJ1ZSk7XG4gICAgICBpZiAodGV4dENvbG9yID09PSAnI2ZmZmZmZicpIGxhYmVsLnNldENvbG9yKCcjMDkwYTE0Jyk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMS4wMyk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhdyhmYWxzZSk7XG4gICAgICBsYWJlbC5zZXRDb2xvcih0ZXh0Q29sb3IpO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBBdWRpb01hbmFnZXIudW5sb2NrQW5kUGxheUJnbSh0aGlzKTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHJldHVybiBsYWJlbDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0SGVhZEJ0blRleHQoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYEhFQUQgU0laRTogJHtnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSA9PT0gJ2JpZycgPyAnQklHIEhFQUQnIDogJ05PUk1BTCd9YDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RmFjZUJ0blRleHQoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYEVORU1JRVM6ICR7RU5FTVlfRkFDRV9MQUJFTFNbZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZV19YDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TXV0ZUJ0blRleHQoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gYEFVRElPOiAke2dsb2JhbFNhdmVEYXRhLm11dGVkID8gJ01VVEVEJyA6ICdPTid9YDtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlSGVhZE1vZGUoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dDogSGVhZE1vZGUgPSBnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSA9PT0gJ25vcm1hbCcgPyAnYmlnJyA6ICdub3JtYWwnO1xuICAgIHNldEdsb2JhbFNhdmVEYXRhKHsgLi4uZ2xvYmFsU2F2ZURhdGEsIGhlYWRNb2RlOiBuZXh0IH0pO1xuICAgIHRoaXMuaGVhZEJ0bkxhYmVsLnNldFRleHQodGhpcy5nZXRIZWFkQnRuVGV4dCgpKTtcbiAgICB0aGlzLnJlZnJlc2hQcmV2aWV3SGVhZHMoKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEoZ2xvYmFsU2F2ZURhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGN5Y2xlRW5lbXlGYWNlcygpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBFTkVNWV9GQUNFX09SREVSLmluZGV4T2YoZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZSk7XG4gICAgY29uc3QgbmV4dDogRW5lbXlGYWNlTW9kZSA9IEVORU1ZX0ZBQ0VfT1JERVJbKGlkeCArIDEpICUgRU5FTVlfRkFDRV9PUkRFUi5sZW5ndGhdO1xuICAgIHNldEdsb2JhbFNhdmVEYXRhKHsgLi4uZ2xvYmFsU2F2ZURhdGEsIGVuZW15RmFjZU1vZGU6IG5leHQgfSk7XG4gICAgdGhpcy5mYWNlQnRuTGFiZWwuc2V0VGV4dCh0aGlzLmdldEZhY2VCdG5UZXh0KCkpO1xuICAgIHRoaXMucmVmcmVzaFByZXZpZXdIZWFkcygpO1xuICAgIHBlcnNpc3RTYXZlRGF0YShnbG9iYWxTYXZlRGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gIWdsb2JhbFNhdmVEYXRhLm11dGVkO1xuICAgIHNldEdsb2JhbFNhdmVEYXRhKHsgLi4uZ2xvYmFsU2F2ZURhdGEsIG11dGVkOiBuZXh0IH0pO1xuICAgIEF1ZGlvTWFuYWdlci5zZXRNdXRlZChuZXh0LCB0aGlzKTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KHRoaXMuZ2V0TXV0ZUJ0blRleHQoKSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKGdsb2JhbFNhdmVEYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hQcmV2aWV3SGVhZHMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNCaWcgPSBnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSA9PT0gJ2JpZyc7XG5cbiAgICAvLyBIZXJvIGhlYWQgb3ZlcmxheTogaGlkZGVuIGluIG5vcm1hbCBtb2RlIChiYXNlIHNwcml0ZSBoYXMgY2xlYW4gaGVhZCksIGh1Z2UgaW4gQmlnIEhlYWQgbW9kZVxuICAgIHRoaXMuaGVyb0hlYWRPdmVybGF5LnNldFZpc2libGUoaXNCaWcpO1xuICAgIHRoaXMuaGVyb0hlYWRPdmVybGF5LnNldFNjYWxlKGlzQmlnID8gMC4yMSA6IDAuMTIpO1xuXG4gICAgLy8gRW5lbXkgc3dhcHBhYmxlIGhlYWQgb3ZlcmxheTogYWx3YXlzIHNob3dzIHNlbGVjdGVkIGZhY2UgYXQgbm9ybWFsIG9yIGJpZyBzY2FsZVxuICAgIGxldCBmYWNlS2V5OiBFeGNsdWRlPEVuZW15RmFjZU1vZGUsICdtaXhlZCc+O1xuICAgIGlmIChnbG9iYWxTYXZlRGF0YS5lbmVteUZhY2VNb2RlID09PSAnbWl4ZWQnKSB7XG4gICAgICBjb25zdCBrZXlzOiBFeGNsdWRlPEVuZW15RmFjZU1vZGUsICdtaXhlZCc+W10gPSBbJ2JlYW5pZScsICdtb2hhd2snLCAnc2hhZGVzJywgJ2JydWlzZXInLCAnY3liZXInXTtcbiAgICAgIGZhY2VLZXkgPSBrZXlzW3RoaXMucHJldmlld0ZhY2VJbmRleCAlIGtleXMubGVuZ3RoXTtcbiAgICB9IGVsc2Uge1xuICAgICAgZmFjZUtleSA9IGdsb2JhbFNhdmVEYXRhLmVuZW15RmFjZU1vZGU7XG4gICAgfVxuICAgIHRoaXMuZW5lbXlIZWFkT3ZlcmxheS5zZXRGcmFtZShIRUFEX0ZSQU1FX01BUFtmYWNlS2V5XS5mcmFtZSk7XG4gICAgdGhpcy5lbmVteUhlYWRPdmVybGF5LnNldFNjYWxlKGlzQmlnID8gMC4yMSA6IDAuMTQ1KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgQXVkaW9NYW5hZ2VyLnVubG9ja0FuZFBsYXlCZ20odGhpcyk7XG4gICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1N0cmVldFNjZW5lJyk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5za3lsaW5lLnRpbGVQb3NpdGlvblggKz0gMTQgKiBkdDtcbiAgICB0aGlzLmJ1aWxkaW5ncy50aWxlUG9zaXRpb25YICs9IDQyICogZHQ7XG4gICAgdGhpcy5zdHJlZXQudGlsZVBvc2l0aW9uWCArPSA4NSAqIGR0O1xuXG4gICAgLy8gU3VidGxlIHdhbGsgYm9iIG9uIHByZXZpZXcgaGVhZHNcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMTIpICogMjtcbiAgICB0aGlzLmhlcm9IZWFkT3ZlcmxheS55ID0gNjY4IC0gOTYgKyBib2I7XG4gICAgdGhpcy5lbmVteUhlYWRPdmVybGF5LnkgPSA2NjggLSA5NSAtIGJvYjtcblxuICAgIGlmIChnbG9iYWxTYXZlRGF0YS5lbmVteUZhY2VNb2RlID09PSAnbWl4ZWQnKSB7XG4gICAgICB0aGlzLmZhY2VDeWNsZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuZmFjZUN5Y2xlVGltZXIgPj0gMS4xKSB7XG4gICAgICAgIHRoaXMuZmFjZUN5Y2xlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnByZXZpZXdGYWNlSW5kZXggPSAodGhpcy5wcmV2aWV3RmFjZUluZGV4ICsgMSkgJSA1O1xuICAgICAgICB0aGlzLnJlZnJlc2hQcmV2aWV3SGVhZHMoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIGhwOiAxMjAsXG4gICAgICAgIG1heEhwOiAxMjAsXG4gICAgICAgIGNvbWJvOiAwLFxuICAgICAgICBtYXhDb21ibzogZ2xvYmFsU2F2ZURhdGEubWF4Q29tYm8sXG4gICAgICAgIGJsb2NrOiAxLFxuICAgICAgICB3YXZlOiAxLFxuICAgICAgICBlbmVtaWVzQWxpdmU6IDAsXG4gICAgICAgIGhlYWRNb2RlOiBnbG9iYWxTYXZlRGF0YS5oZWFkTW9kZSxcbiAgICAgICAgZW5lbXlGYWNlTW9kZTogZ2xvYmFsU2F2ZURhdGEuZW5lbXlGYWNlTW9kZSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogMTU1LFxuICAgICAgICAgIHk6IDY2OCxcbiAgICAgICAgICB6OiAwLFxuICAgICAgICAgIGZhY2luZzogMSxcbiAgICAgICAgICBzdGF0ZTogJ2lkbGUnLFxuICAgICAgICAgIHBvd2VyTGV2ZWw6IDAsXG4gICAgICAgICAgZmx1cnJ5TGV2ZWw6IDAsXG4gICAgICAgIH0sXG4gICAgICAgIGJlc3RTY29yZTogZ2xvYmFsU2F2ZURhdGEuYmVzdFNjb3JlLFxuICAgICAgICBsaWZldGltZUtPczogZ2xvYmFsU2F2ZURhdGEubGlmZXRpbWVLT3MsXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IG1zID0gTWF0aC5tYXgoMCwgc2Vjb25kcyAqIDEwMDApO1xuICAgICAgICB0aGlzLnVwZGF0ZSh0aGlzLnRpbWUubm93ICsgbXMsIG1zKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge30sXG4gICAgICByZXN1bWU6ICgpID0+IHt9LFxuICAgICAgdG9nZ2xlSGVhZE1vZGU6ICgpID0+IHRoaXMudG9nZ2xlSGVhZE1vZGUoKSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0VaLE1BQU0sYUFBYTtBQUNuQixNQUFNLGNBQWM7QUFHcEIsTUFBTSxnQkFBZ0I7QUFDdEIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sYUFBYTtBQUduQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sY0FBYyxjQUFjLGVBQWU7QUFHakQsTUFBTSxnQkFBZ0I7QUFDdEIsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxnQkFBZ0I7QUFDdEIsTUFBTSxVQUFVO0FBR2hCLE1BQU0sY0FBYztBQUNwQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxZQUFZO0FBQ2xCLE1BQU0scUJBQXFCO0FBRzNCLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sd0JBQXdCO0FBRzlCLE1BQU0saUJBQTRGO0FBQUEsSUFDdkcsUUFBUSxFQUFFLE9BQU8sR0FBRyxPQUFPLGNBQWM7QUFBQSxJQUN6QyxRQUFRLEVBQUUsT0FBTyxHQUFHLE9BQU8saUJBQWlCO0FBQUEsSUFDNUMsUUFBUSxFQUFFLE9BQU8sR0FBRyxPQUFPLGNBQWM7QUFBQSxJQUN6QyxTQUFTLEVBQUUsT0FBTyxHQUFHLE9BQU8sbUJBQW1CO0FBQUEsSUFDL0MsT0FBTyxFQUFFLE9BQU8sR0FBRyxPQUFPLGNBQWM7QUFBQSxFQUMxQztBQUVPLE1BQU0sa0JBQWtCO0FBRXhCLE1BQU0sbUJBQW9DO0FBQUEsSUFDL0M7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJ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QUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVLGVBQWU7QUFBQSxVQUN6QixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxVQUFVLGVBQWU7QUFBQSxVQUN6QixlQUFlLGVBQWU7QUFBQSxVQUM5QixRQUFRO0FBQUEsWUFDTixHQUFHO0FBQUEsWUFDSCxHQUFHO0FBQUEsWUFDSCxHQUFHO0FBQUEsWUFDSCxRQUFRO0FBQUEsWUFDUixPQUFPO0FBQUEsWUFDUCxZQUFZO0FBQUEsWUFDWixhQUFhO0FBQUEsVUFDZjtBQUFBLFVBQ0EsV0FBVyxlQUFlO0FBQUEsVUFDMUIsYUFBYSxlQUFlO0FBQUEsUUFDOUI7QUFBQSxRQUNBLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixnQkFBTSxLQUFLLEtBQUssSUFBSSxHQUFHLFVBQVUsR0FBSTtBQUNyQyxlQUFLLE9BQU8sS0FBSyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQUEsUUFDcEM7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUFBLFFBQUM7QUFBQSxRQUNkLFFBQVEsTUFBTTtBQUFBLFFBQUM7QUFBQSxRQUNmLGdCQUFnQixNQUFNLEtBQUssZUFBZTtBQUFBLE1BQzVDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBTmpiQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPO0FBQUEsSUFDUCxRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixVQUFVO0FBQUEsSUFDVixhQUFhO0FBQUEsSUFDYixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsSUFDM0I7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksV0FBVztBQUFBLEVBQzVDO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFFbkMsU0FBTyxpQkFBaUIsVUFBVSxNQUFNO0FBQ3RDLFFBQUksS0FBSyxZQUFZLEtBQUssVUFBVSxLQUFLLE1BQU0sUUFBUTtBQUNyRCxXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRixDQUFDO0FBRUQsTUFBTSxTQUFTLEtBQUs7QUFDcEIsTUFBSSxRQUFRO0FBQ1YsV0FBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBQUEsRUFDSDsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
