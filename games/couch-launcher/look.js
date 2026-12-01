/* Couch Look — visual/audio styling layer for the EmulatorJS couch launcher.
 *
 * Levers (all proven in the Look Lab, Dec 1 2026 — see LOOK.md):
 *  - Game Boy palettes via Gambatte core options. Core options only reach
 *    the core at load time, from EJS's persisted per-game settings, so a
 *    palette change is seeded with EJS_emulator.changeSettingOption()
 *    (the settings-menu call, which persists) followed by ONE reload.
 *    After the reload the values match, so it cannot loop.
 *  - Shaders via the "shader" setting: seeded in EJS_defaultOptions at
 *    boot and changeable live with changeSettingOption(). OFF by default
 *    (guardrail: phones stay at 60 FPS unless the user opts in).
 *  - Screen overlays in pure CSS (look.css). Never backdrop filter.
 *  - "Warm Sound": EmulatorJS connects its audio node straight to
 *    AudioContext.destination; the connect() patch below (installed at
 *    script load, before the emulator boots) reroutes that connection
 *    through a BiquadFilter lowpass. Warm = 850 Hz, off = 19 kHz (open).
 *
 * Settings persist in localStorage under "couch-look-v1" and apply on boot.
 * This module is additive: it never modifies couch-controls.js/css.
 */
(function () {
  "use strict";

  var LS_KEY = "couch-look-v1";

  /* Core-option defaults read from the running Gambatte core
     (getSettingValue on a clean boot): hwmode "Auto", colorization
     "disabled", internal_palette "GB - DMG". "Default (GBC)" restores
     exactly those, so a game goes back to its published colors. */
  var PALETTES = [
    { id: "default", label: "Default (GBC)", opts: {
      gambatte_gb_hwmode: "Auto",
      gambatte_gb_colorization: "disabled",
      gambatte_gb_internal_palette: "GB - DMG" } },
    { id: "dmg", label: "DMG Green", opts: {
      gambatte_gb_hwmode: "GB",
      gambatte_gb_colorization: "internal",
      gambatte_gb_internal_palette: "GB - DMG" } },
    { id: "warm", label: "Warm · Halloween", opts: {
      gambatte_gb_hwmode: "GB",
      gambatte_gb_colorization: "internal",
      gambatte_gb_internal_palette: "TWB64 - Pack 1",
      gambatte_gb_palette_twb64_1: "TWB64 077 - Halloween Ver." } },
    { id: "blue", label: "Mega Blue", opts: {
      gambatte_gb_hwmode: "GB",
      gambatte_gb_colorization: "internal",
      gambatte_gb_internal_palette: "TWB64 - Pack 2",
      gambatte_gb_palette_twb64_2: "TWB64 159 - Sonic Mega Blue" } },
    { id: "purple", label: "Army Purple", opts: {
      gambatte_gb_hwmode: "GB",
      gambatte_gb_colorization: "internal",
      gambatte_gb_internal_palette: "TWB64 - Pack 3",
      gambatte_gb_palette_twb64_3: "TWB64 296 - BANGTAN ARMY PURPLE" } }
  ];
  /* NOTE: the core palette named "GBC - Orange" renders all-white in
     EmulatorJS 4.2.3 — never offer it. The TWB64 picks above were each
     boot-verified in the lab/probes. */

  var SHADERS = [
    { id: "off", label: "Off", value: "disabled" },
    { id: "crt", label: "CRT", value: "crt-geom.glslp" },
    { id: "aperture", label: "Aperture", value: "crt-aperture.glslp" }
  ];

  var DEFAULTS = { palette: "default", shader: "off", overlay: "off", vignette: false, warm: false };
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) return Object.assign({}, DEFAULTS, JSON.parse(raw));
    } catch (e) {}
    return Object.assign({}, DEFAULTS);
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  /* ---------- Warm Sound: WebAudio connect() patch ----------
     Installed at script load — must land before the emulator creates
     its AudioContext and connects to the speakers. */
  var warmFilters = new Set();
  var rawConnect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest) {
    if (dest && dest instanceof AudioDestinationNode) {
      var ctx = this.context;
      if (!ctx.__couchLook) {
        var f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = state.warm ? 850 : 19000;
        f.Q.value = 0.4;
        rawConnect.call(f, ctx.destination);
        ctx.__couchLook = { filter: f };
        warmFilters.add(f);
      }
      return rawConnect.call(this, ctx.__couchLook.filter);
    }
    return rawConnect.apply(this, arguments);
  };
  function applyWarm() {
    warmFilters.forEach(function (f) {
      try { f.frequency.setTargetAtTime(state.warm ? 850 : 19000, f.context.currentTime, 0.03); } catch (e) {}
    });
  }

  /* ---------- Palettes ---------- */
  function isGBCore() {
    var c = "";
    try { c = (window.EJS_core || "").toLowerCase(); } catch (e) {}
    return c === "gb" || c === "gambatte";
  }
  function seedPaletteIfNeeded() {
    if (!isGBCore()) return;
    var emu = window.EJS_emulator;
    if (!emu || typeof emu.changeSettingOption !== "function" || typeof emu.getSettingValue !== "function") return;
    var opts = byId(PALETTES, state.palette).opts;
    var dirty = false;
    Object.keys(opts).forEach(function (k) {
      var cur = null;
      try { cur = emu.getSettingValue(k); } catch (e) {}
      if (cur !== opts[k]) {
        try { emu.changeSettingOption(k, opts[k]); dirty = true; } catch (e) {}
      }
    });
    if (dirty) setTimeout(function () { location.reload(); }, 350);
  }

  /* ---------- Boot (full launcher, loader.js flow) ----------
     Call AFTER CouchControls.applyEmulatorJSConfig() (which forces
     shader:'disabled' into EJS_defaultOptions) and BEFORE the
     EmulatorJS loader script is injected. */
  function boot() {
    var sh = byId(SHADERS, state.shader);
    window.EJS_defaultOptions = Object.assign({}, window.EJS_defaultOptions || {}, { shader: sh.value });
    var prev = window.EJS_onGameStart;
    window.EJS_onGameStart = function () {
      if (typeof prev === "function") { try { prev.apply(this, arguments); } catch (e) {} }
      seedPaletteIfNeeded();
    };
  }

  /* ---------- UI ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function mount(opts) {
    opts = opts || {};
    var lite = opts.mode === "lite";

    /* fx overlay layer */
    var fx = el("div", "cl-fx");
    fx.id = "couch-look-fx";
    fx.innerHTML = '<div class="cl-scan"></div><div class="cl-lcd"></div><div class="cl-vig"></div><div class="cl-bezel"></div>';
    var fxParent = opts.fxParent || document.body;
    if (fxParent === document.body) fx.classList.add("cl-fx-fixed");
    fxParent.appendChild(fx);

    /* button */
    var btn = el("button", "cl-btn", "🎨 Look");
    btn.type = "button";
    btn.title = "Look — palettes, shaders, overlays, warm sound";
    if (opts.buttonParent) opts.buttonParent.appendChild(btn);
    else { btn.classList.add("cl-btn-float"); document.body.appendChild(btn); }

    /* panel */
    var panel = el("div", "cl-panel");
    panel.hidden = true;
    panel.appendChild(el("h2", null, "🎨 LOOK"));
    document.body.appendChild(panel);

    function group(label) {
      var g = el("div", "cl-group");
      g.appendChild(el("div", "cl-group-label", label));
      var row = el("div", "cl-opts");
      g.appendChild(row);
      panel.appendChild(g);
      return row;
    }
    function radio(row, items, current, onPick) {
      var btns = {};
      items.forEach(function (it) {
        var b = el("button", "cl-opt" + (it.id === current ? " on" : ""), it.label);
        b.type = "button";
        b.addEventListener("click", function () {
          Object.keys(btns).forEach(function (k) { btns[k].classList.toggle("on", k === it.id); });
          onPick(it);
        });
        btns[it.id] = b;
        row.appendChild(b);
      });
      return btns;
    }
    function toggle(row, label, current, onFlip) {
      var b = el("button", "cl-opt" + (current ? " on" : ""), label + ": " + (current ? "On" : "Off"));
      b.type = "button";
      b.addEventListener("click", function () {
        var on = !b.classList.contains("on");
        b.classList.toggle("on", on);
        b.textContent = label + ": " + (on ? "On" : "Off");
        onFlip(on);
      });
      row.appendChild(b);
      return b;
    }

    function applyFx() {
      fx.setAttribute("data-overlay", state.overlay);
      fx.setAttribute("data-vignette", state.vignette ? "on" : "off");
    }

    if (!lite) {
      radio(group("PALETTE — GAME BOY"), PALETTES, state.palette, function (it) {
        state.palette = it.id; save(); seedPaletteIfNeeded();
      });
      radio(group("SHADER — OFF BY DEFAULT (60 FPS)"), SHADERS, state.shader, function (it) {
        state.shader = it.id; save();
        window.EJS_defaultOptions = Object.assign({}, window.EJS_defaultOptions || {}, { shader: it.value });
        var emu = window.EJS_emulator;
        if (emu && typeof emu.changeSettingOption === "function") {
          try { emu.changeSettingOption("shader", it.value); } catch (e) {}
        }
      });
      radio(group("OVERLAY — PURE CSS"), [
        { id: "off", label: "Off" },
        { id: "scanlines", label: "Scanlines" },
        { id: "lcd", label: "LCD Grid" },
        { id: "bezel", label: "Bezel" }
      ], state.overlay, function (it) { state.overlay = it.id; save(); applyFx(); });
      toggle(group("VIGNETTE"), "Vignette", state.vignette, function (on) {
        state.vignette = on; save(); applyFx();
      });
      var note = el("p", "cl-note", "Palette changes restart the game (core options load at boot). Palettes apply to Game Boy games. Shaders are opt-in: off keeps phones at 60 FPS.");
      panel.appendChild(note);
    } else {
      radio(group("OVERLAY — PURE CSS"), [
        { id: "off", label: "Off" },
        { id: "scanlines", label: "Scanlines" },
        { id: "lcd", label: "LCD" },
        { id: "vignette", label: "Vignette" }
      ], state.overlay, function (it) { state.overlay = it.id; save(); applyFx(); });
    }
    toggle(group("SOUND"), "Warm Sound", state.warm, function (on) {
      state.warm = on; save(); applyWarm();
    });

    btn.addEventListener("click", function () {
      panel.hidden = !panel.hidden;
      btn.classList.toggle("on", !panel.hidden);
    });

    applyFx();
    applyWarm();
    return { fx: fx, panel: panel, button: btn };
  }

  window.CouchLook = {
    boot: boot,
    mount: mount,
    seedPaletteIfNeeded: seedPaletteIfNeeded,
    getState: function () { return Object.assign({}, state); },
    PALETTES: PALETTES,
    SHADERS: SHADERS,
    _filters: warmFilters
  };
})();
