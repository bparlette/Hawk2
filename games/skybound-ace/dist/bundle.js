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

  // ../tmp/pf-build-phaser-shim-lYSSsK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-lYSSsK/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SFX_PATHS = {
    shoot: { src: "assets/audio/sfx_shoot.wav", volume: 0.28, cooldownMs: 55 },
    hit: { src: "assets/audio/sfx_hit.wav", volume: 0.36, cooldownMs: 45 },
    explode: { src: "assets/audio/sfx_explode.wav", volume: 0.52, cooldownMs: 70 },
    telegraph: { src: "assets/audio/sfx_telegraph.wav", volume: 0.42, cooldownMs: 320 },
    playerHit: { src: "assets/audio/sfx_player_hit.wav", volume: 0.62, cooldownMs: 200 },
    wave: { src: "assets/audio/sfx_wave.wav", volume: 0.45, cooldownMs: 400 },
    gameover: { src: "assets/audio/sfx_gameover.wav", volume: 0.55, cooldownMs: 500 },
    ui: { src: "assets/audio/sfx_ui.wav", volume: 0.35, cooldownMs: 40 }
  };
  var AudioManager = class {
    bgm = null;
    sfx = /* @__PURE__ */ new Map();
    lastPlayed = /* @__PURE__ */ new Map();
    _muted = false;
    unlocked = false;
    bgmPlaying = false;
    init(initialMuted) {
      this._muted = initialMuted;
      import_howler.Howler.mute(this._muted);
      if (!this.bgm) {
        this.bgm = new import_howler.Howl({
          src: ["assets/audio/bgm_skybound.wav"],
          loop: true,
          volume: 0.34,
          preload: true
        });
      }
      for (const [key, cfg] of Object.entries(SFX_PATHS)) {
        if (!this.sfx.has(key)) {
          this.sfx.set(
            key,
            new import_howler.Howl({
              src: [cfg.src],
              volume: cfg.volume,
              preload: true
            })
          );
        }
      }
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
      } catch {
      }
      if (!this.bgmPlaying) {
        this.startBgm();
      }
    }
    get muted() {
      return this._muted;
    }
    setMuted(muted) {
      this._muted = muted;
      import_howler.Howler.mute(this._muted);
    }
    toggleMute() {
      this.setMuted(!this._muted);
      return this._muted;
    }
    startBgm() {
      if (!this.bgm) return;
      if (!this.bgm.playing()) {
        this.bgm.play();
      }
      this.bgmPlaying = true;
    }
    stopBgm() {
      if (!this.bgm) return;
      this.bgm.stop();
      this.bgmPlaying = false;
    }
    playSfx(key) {
      if (this._muted || !this.unlocked) return;
      const howl = this.sfx.get(key);
      if (!howl) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      const cooldown = SFX_PATHS[key].cooldownMs;
      if (now - prev < cooldown) return;
      this.lastPlayed.set(key, now);
      howl.play();
    }
  };

  // src/platform.ts
  var LEADERBOARD_KEY = "skybound_ace_leaderboard_v1";
  var HIGH_SCORE_KEY = "skybound_ace_high_score_v1";
  var MUTE_KEY = "skybound_ace_muted_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_LEADERBOARD = [
    { initials: "ACE", score: 3500, wave: 5 },
    { initials: "SKY", score: 2400, wave: 4 },
    { initials: "JET", score: 1600, wave: 3 },
    { initials: "FLY", score: 1e3, wave: 2 },
    { initials: "TOP", score: 600, wave: 1 }
  ];
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw);
      }
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function storageGet(key, defaultValue) {
    const sdk = window.pillowfort?.storage;
    if (sdk) {
      try {
        const val = await Promise.race([
          sdk.get(key, defaultValue),
          new Promise((resolve) => setTimeout(() => resolve(defaultValue), 800))
        ]);
        return val ?? defaultValue;
      } catch {
        return defaultValue;
      }
    }
    return readLocalFallback(key, defaultValue);
  }
  async function storageSet(key, value) {
    const sdk = window.pillowfort?.storage;
    if (sdk) {
      try {
        await sdk.set(key, value);
        return;
      } catch {
      }
    }
    writeLocalFallback(key, value);
  }
  function normalizeLeaderboard(raw) {
    if (!Array.isArray(raw)) {
      return DEFAULT_LEADERBOARD.map((entry) => ({ ...entry }));
    }
    const clean = [];
    for (const item of raw) {
      if (!item || typeof item !== "object") continue;
      const rec = item;
      const rawInit = typeof rec.initials === "string" ? rec.initials : "ACE";
      const initials = rawInit.toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(3, "A").slice(0, 3);
      const score = typeof rec.score === "number" && Number.isFinite(rec.score) ? Math.max(0, Math.floor(rec.score)) : 0;
      const wave = typeof rec.wave === "number" && Number.isFinite(rec.wave) ? Math.max(1, Math.floor(rec.wave)) : 1;
      clean.push({ initials, score, wave });
    }
    if (clean.length === 0) {
      return DEFAULT_LEADERBOARD.map((entry) => ({ ...entry }));
    }
    clean.sort((a, b) => b.score - a.score || b.wave - a.wave);
    return clean.slice(0, 5);
  }
  async function loadLeaderboard() {
    const [rawBoard, rawHigh] = await Promise.all([
      storageGet(LEADERBOARD_KEY, null),
      storageGet(HIGH_SCORE_KEY, 0)
    ]);
    const entries = normalizeLeaderboard(rawBoard);
    const boardTop = entries[0]?.score ?? 0;
    const highScore = Math.max(boardTop, Number.isFinite(rawHigh) ? rawHigh : 0);
    return { entries, highScore };
  }
  async function saveLeaderboard(entries) {
    const sorted = normalizeLeaderboard(entries);
    const topScore = sorted[0]?.score ?? 0;
    await Promise.all([
      storageSet(LEADERBOARD_KEY, sorted),
      storageSet(HIGH_SCORE_KEY, topScore)
    ]);
    return sorted;
  }
  async function loadMutedPreference() {
    const muted = await storageGet(MUTE_KEY, false);
    return Boolean(muted);
  }
  async function saveMutedPreference(muted) {
    await storageSet(MUTE_KEY, muted);
  }
  function setTouchControls(enabled) {
    if (enabled) {
      window.pillowfort?.gamepad?.setControls({
        dpad: true,
        a: { label: "FIRE", key: "Space" }
      });
    } else {
      window.pillowfort?.gamepad?.setControls(null);
    }
  }

  // src/scoreboard.ts
  var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var ArcadeScoreboard = class {
    scene;
    root;
    callbacks;
    letters = ["A", "A", "A"];
    activeSlot = 0;
    saved = false;
    entries = [];
    finalScore = 0;
    finalWave = 1;
    highlightIdx = -1;
    panelW = 460;
    panelH = 490;
    letterTexts = [];
    slotFrames = [];
    cursorText;
    saveBtn;
    playBtn;
    statusText;
    rowsContainer;
    backdrop;
    entryGroup;
    keyListener;
    constructor(scene, callbacks) {
      this.scene = scene;
      this.callbacks = callbacks;
      this.root = scene.add.container(0, 0).setDepth(500).setScrollFactor(0).setVisible(false);
    }
    get isVisible() {
      return this.root.visible;
    }
    show(score, wave, entries, lastInitials) {
      this.finalScore = score;
      this.finalWave = wave;
      this.entries = entries.map((e) => ({ ...e }));
      this.saved = false;
      this.highlightIdx = -1;
      this.activeSlot = 0;
      const cleanInit = (lastInitials || "ACE").toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(3, "A");
      this.letters = [cleanInit[0] ?? "A", cleanInit[1] ?? "A", cleanInit[2] ?? "A"];
      this.rebuild();
      this.root.setVisible(true);
      this.bindKeys();
    }
    hide() {
      this.unbindKeys();
      this.root.setVisible(false);
      this.root.removeAll(true);
    }
    resize(width, height) {
      if (!this.root.visible) return;
      if (this.backdrop) {
        this.backdrop.setSize(width, height).setPosition(width / 2, height / 2);
      }
      this.root.setPosition(0, 0);
      this.rebuild();
    }
    destroy() {
      this.unbindKeys();
      this.root.destroy(true);
    }
    rebuild() {
      this.root.removeAll(true);
      this.letterTexts = [];
      this.slotFrames = [];
      const { width, height } = this.scene.scale;
      const shortH = height < 480;
      const compact = width < 520 || shortH;
      this.panelW = Math.min(width - 28, shortH ? 440 : compact ? 370 : 470);
      this.panelH = Math.min(height - 20, shortH ? 360 : compact ? 450 : 510);
      this.backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 199706, 0.72).setInteractive();
      this.root.add(this.backdrop);
      const panel = this.scene.add.container(width / 2, height / 2);
      this.root.add(panel);
      const bg = this.scene.add.rectangle(0, 0, this.panelW, this.panelH, 530998, 0.96).setStrokeStyle(3, 3718648, 1);
      const innerBorder = this.scene.add.rectangle(0, 0, this.panelW - 12, this.panelH - 12, 0, 0).setStrokeStyle(1, 16498468, 0.55);
      panel.add([bg, innerBorder]);
      const topY = -this.panelH / 2;
      const title = this.scene.add.text(0, topY + (shortH ? 20 : 28), "GAME OVER", {
        fontFamily: "PressStart2P, monospace",
        fontSize: shortH ? "16px" : compact ? "20px" : "26px",
        color: "#fb7185",
        stroke: "#1e0610",
        strokeThickness: 5
      }).setOrigin(0.5);
      const scoreSummary = this.scene.add.text(
        0,
        topY + (shortH ? 42 : 62),
        `SCORE ${String(this.finalScore).padStart(6, "0")}   \xB7   WAVE ${this.finalWave}`,
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: shortH ? "12px" : compact ? "14px" : "16px",
          fontStyle: "bold",
          color: "#fde047"
        }
      ).setOrigin(0.5);
      panel.add([title, scoreSummary]);
      this.entryGroup = this.scene.add.container(0, topY + (shortH ? 90 : 128));
      panel.add(this.entryGroup);
      if (!this.saved) {
        const promptLbl = this.scene.add.text(0, shortH ? -26 : -34, "ENTER INITIALS", {
          fontFamily: "Silkscreen, monospace",
          fontSize: shortH ? "11px" : "13px",
          fontStyle: "bold",
          color: "#7dd3fc"
        }).setOrigin(0.5);
        this.entryGroup.add(promptLbl);
        const slotSpacing = compact ? 54 : 64;
        for (let i = 0; i < 3; i++) {
          const sx = (i - 1) * slotSpacing;
          const upBtn = this.scene.add.text(sx, shortH ? -10 : -12, "\u25B2", {
            fontFamily: "Silkscreen, monospace",
            fontSize: shortH ? "13px" : "16px",
            color: "#bae6fd"
          }).setOrigin(0.5).setInteractive({ useHandCursor: true });
          upBtn.on("pointerdown", () => {
            this.activeSlot = i;
            this.stepLetter(i, 1);
          });
          const frame = this.scene.add.rectangle(sx, shortH ? 12 : 16, shortH ? 38 : 44, shortH ? 34 : 42, 993613, 1).setStrokeStyle(2, i === this.activeSlot ? 16498468 : 3718648, 1).setInteractive({ useHandCursor: true });
          frame.on("pointerdown", () => {
            this.activeSlot = i;
            this.refreshLetters();
            this.callbacks.onTickSfx();
          });
          const chText = this.scene.add.text(sx, shortH ? 12 : 16, this.letters[i], {
            fontFamily: "PressStart2P, monospace",
            fontSize: shortH ? "16px" : "20px",
            color: "#ffffff"
          }).setOrigin(0.5);
          const dnBtn = this.scene.add.text(sx, shortH ? 34 : 45, "\u25BC", {
            fontFamily: "Silkscreen, monospace",
            fontSize: shortH ? "13px" : "16px",
            color: "#bae6fd"
          }).setOrigin(0.5).setInteractive({ useHandCursor: true });
          dnBtn.on("pointerdown", () => {
            this.activeSlot = i;
            this.stepLetter(i, -1);
          });
          this.slotFrames.push(frame);
          this.letterTexts.push(chText);
          this.entryGroup.add([upBtn, frame, chText, dnBtn]);
        }
        if (!shortH) {
          this.cursorText = this.scene.add.text(0, 65, "TYPE OR USE ARROWS \xB7 SAVE SCORE", {
            fontFamily: "Silkscreen, monospace",
            fontSize: "11px",
            color: "#94a3b8"
          }).setOrigin(0.5);
          this.entryGroup.add(this.cursorText);
        }
      } else {
        this.statusText = this.scene.add.text(0, 10, `RECORD SAVED: ${this.letters.join("")}`, {
          fontFamily: "PressStart2P, monospace",
          fontSize: compact ? "13px" : "15px",
          color: "#4ade80"
        }).setOrigin(0.5);
        this.entryGroup.add(this.statusText);
      }
      const boardY = topY + (shortH ? 160 : 236);
      const boardHeader = this.scene.add.text(0, boardY - 14, "TOP ACES", {
        fontFamily: "PressStart2P, monospace",
        fontSize: shortH ? "11px" : "13px",
        color: "#38bdf8"
      }).setOrigin(0.5);
      panel.add(boardHeader);
      const divider = this.scene.add.rectangle(0, boardY - 2, this.panelW - 48, 2, 1981023, 1);
      panel.add(divider);
      this.rowsContainer = this.scene.add.container(0, boardY + 12);
      panel.add(this.rowsContainer);
      this.renderRows(compact, shortH);
      const btnY = this.panelH / 2 - (shortH ? 28 : 42);
      const btnH = shortH ? 34 : 42;
      if (!this.saved) {
        this.saveBtn = this.createArcadeButton(
          -90,
          btnY,
          164,
          btnH,
          "SAVE SCORE",
          1483594,
          4906624,
          () => this.commitSave()
        );
        this.playBtn = this.createArcadeButton(
          90,
          btnY,
          164,
          btnH,
          "PLAY AGAIN",
          165063,
          3718648,
          () => {
            this.commitSave();
            this.callbacks.onPlayAgain();
          }
        );
        panel.add([this.saveBtn, this.playBtn]);
      } else {
        this.playBtn = this.createArcadeButton(
          0,
          btnY,
          210,
          btnH,
          "PLAY AGAIN",
          165063,
          3718648,
          () => this.callbacks.onPlayAgain()
        );
        panel.add(this.playBtn);
      }
      this.root.setScrollFactor(0, 0, true);
    }
    renderRows(compact, shortH = false) {
      this.rowsContainer.removeAll(true);
      const rowStep = shortH ? 20 : compact ? 26 : 30;
      const colW = this.panelW - 60;
      for (let i = 0; i < 5; i++) {
        const entry = this.entries[i];
        const ry = i * rowStep;
        const isNew = i === this.highlightIdx;
        if (isNew) {
          const hl = this.scene.add.rectangle(0, ry, colW + 14, rowStep - 4, 16498468, 0.16);
          this.rowsContainer.add(hl);
        }
        const rankColor = isNew ? "#fde047" : i === 0 ? "#facc15" : "#e2e8f0";
        const rankTxt = entry ? `${i + 1}.` : `${i + 1}.`;
        const initTxt = entry ? entry.initials : "---";
        const waveTxt = entry ? `W${entry.wave}` : "--";
        const scoreTxt = entry ? String(entry.score).padStart(6, "0") : "000000";
        const leftText = this.scene.add.text(-colW / 2, ry, `${rankTxt}  ${initTxt}`, {
          fontFamily: "PressStart2P, monospace",
          fontSize: compact ? "12px" : "13px",
          color: rankColor
        }).setOrigin(0, 0.5);
        const midText = this.scene.add.text(22, ry, waveTxt, {
          fontFamily: "Silkscreen, monospace",
          fontSize: compact ? "13px" : "14px",
          color: isNew ? "#fde047" : "#7dd3fc"
        }).setOrigin(0.5, 0.5);
        const rightText = this.scene.add.text(colW / 2, ry, scoreTxt, {
          fontFamily: "PressStart2P, monospace",
          fontSize: compact ? "12px" : "13px",
          color: rankColor
        }).setOrigin(1, 0.5);
        this.rowsContainer.add([leftText, midText, rightText]);
      }
    }
    createArcadeButton(x, y, w, h, label, fillColor, borderColor, onClick) {
      const c = this.scene.add.container(x, y);
      const rect = this.scene.add.rectangle(0, 0, w, h, fillColor, 1).setStrokeStyle(2, borderColor, 1).setInteractive({ useHandCursor: true });
      const txt = this.scene.add.text(0, 0, label, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      rect.on("pointerover", () => {
        rect.setFillStyle(borderColor, 1);
        c.setScale(1.03);
      });
      rect.on("pointerout", () => {
        rect.setFillStyle(fillColor, 1);
        c.setScale(1);
      });
      rect.on("pointerdown", () => {
        this.callbacks.onTickSfx();
        onClick();
      });
      c.add([rect, txt]);
      return c;
    }
    stepLetter(slot, delta) {
      if (this.saved) return;
      const cur = this.letters[slot] ?? "A";
      const idx = CHARS.indexOf(cur);
      const nextIdx = (idx + delta + CHARS.length) % CHARS.length;
      this.letters[slot] = CHARS[nextIdx] ?? "A";
      this.refreshLetters();
      this.callbacks.onTickSfx();
    }
    refreshLetters() {
      for (let i = 0; i < 3; i++) {
        this.letterTexts[i]?.setText(this.letters[i] ?? "A");
        this.slotFrames[i]?.setStrokeStyle(2, i === this.activeSlot ? 16498468 : 3718648, 1);
      }
    }
    commitSave() {
      if (this.saved) return;
      this.saved = true;
      const initials = this.letters.join("");
      const newEntry = {
        initials,
        score: this.finalScore,
        wave: this.finalWave
      };
      const combined = [...this.entries, newEntry].sort(
        (a, b) => b.score - a.score || b.wave - a.wave
      );
      this.entries = combined.slice(0, 5);
      this.highlightIdx = this.entries.indexOf(newEntry);
      this.callbacks.onSave(initials);
      this.rebuild();
    }
    bindKeys() {
      this.unbindKeys();
      this.keyListener = (ev) => {
        if (!this.root.visible) return;
        const key = ev.key;
        if (this.saved) {
          if (key === "Enter" || key === " ") {
            ev.preventDefault();
            this.callbacks.onPlayAgain();
          }
          return;
        }
        if (key === "ArrowUp" || key === "w" || key === "W") {
          ev.preventDefault();
          this.stepLetter(this.activeSlot, 1);
        } else if (key === "ArrowDown" || key === "s" || key === "S") {
          ev.preventDefault();
          this.stepLetter(this.activeSlot, -1);
        } else if (key === "ArrowLeft") {
          ev.preventDefault();
          this.activeSlot = (this.activeSlot + 2) % 3;
          this.refreshLetters();
          this.callbacks.onTickSfx();
        } else if (key === "ArrowRight") {
          ev.preventDefault();
          this.activeSlot = (this.activeSlot + 1) % 3;
          this.refreshLetters();
          this.callbacks.onTickSfx();
        } else if (key === "Backspace") {
          ev.preventDefault();
          this.activeSlot = Math.max(0, this.activeSlot - 1);
          this.refreshLetters();
          this.callbacks.onTickSfx();
        } else if (/^[a-zA-Z0-9]$/.test(key)) {
          ev.preventDefault();
          this.letters[this.activeSlot] = key.toUpperCase();
          if (this.activeSlot < 2) {
            this.activeSlot += 1;
          }
          this.refreshLetters();
          this.callbacks.onTickSfx();
        } else if (key === "Enter") {
          ev.preventDefault();
          this.commitSave();
        }
      };
      window.addEventListener("keydown", this.keyListener);
    }
    unbindKeys() {
      if (this.keyListener) {
        window.removeEventListener("keydown", this.keyListener);
        this.keyListener = void 0;
      }
    }
  };

  // src/waves.ts
  function buildWavePlan(wave) {
    const events = [];
    const speedMult = Math.min(1.85, 1 + (wave - 1) * 0.085);
    const fireRateMult = Math.min(2, 1 + (wave - 1) * 0.12);
    let t = 450;
    if (wave === 1) {
      events.push(
        { delayMs: t, kind: "scout", xRatio: 0.5 },
        { delayMs: t + 220, kind: "scout", xRatio: 0.32 },
        { delayMs: t + 220, kind: "scout", xRatio: 0.68 }
      );
      t += 1650;
      events.push(
        { delayMs: t, kind: "scout", xRatio: 0.24 },
        { delayMs: t + 340, kind: "scout", xRatio: 0.5 },
        { delayMs: t + 680, kind: "scout", xRatio: 0.76 }
      );
      t += 1650;
      events.push({ delayMs: t, kind: "bomber", xRatio: 0.5 });
      t += 950;
      events.push(
        { delayMs: t, kind: "scout", xRatio: 0.3 },
        { delayMs: t, kind: "scout", xRatio: 0.7 }
      );
      return { wave, title: "FIRST SORTIE", events, speedMult, fireRateMult };
    }
    const scoutCount = 6 + Math.min(10, wave * 2);
    const bomberCount = 1 + Math.min(6, Math.floor(wave * 1.1));
    const aceCount = wave >= 3 ? Math.min(4, Math.floor((wave - 1) / 2) + 1) : 0;
    let scoutsLeft = scoutCount;
    let bombersLeft = bomberCount;
    let acesLeft = aceCount;
    while (scoutsLeft > 0 || bombersLeft > 0 || acesLeft > 0) {
      if (scoutsLeft >= 3) {
        const center = 0.28 + Math.random() * 0.44;
        events.push(
          { delayMs: t, kind: "scout", xRatio: clampRatio(center) },
          { delayMs: t + 220, kind: "scout", xRatio: clampRatio(center - 0.16) },
          { delayMs: t + 220, kind: "scout", xRatio: clampRatio(center + 0.16) }
        );
        scoutsLeft -= 3;
        t += 1250;
      } else if (scoutsLeft > 0) {
        events.push({
          delayMs: t,
          kind: "scout",
          xRatio: 0.18 + Math.random() * 0.64
        });
        scoutsLeft -= 1;
        t += 480;
      }
      if (bombersLeft > 0) {
        const pair = bombersLeft >= 2 && wave >= 3 && Math.random() < 0.55;
        if (pair) {
          events.push(
            { delayMs: t, kind: "bomber", xRatio: 0.25 + Math.random() * 0.15 },
            { delayMs: t + 280, kind: "bomber", xRatio: 0.6 + Math.random() * 0.15 }
          );
          bombersLeft -= 2;
          t += 1350;
        } else {
          events.push({
            delayMs: t,
            kind: "bomber",
            xRatio: 0.2 + Math.random() * 0.6
          });
          bombersLeft -= 1;
          t += 950;
        }
      }
      if (acesLeft > 0) {
        events.push({
          delayMs: t,
          kind: "ace",
          xRatio: acesLeft % 2 === 0 ? 0.3 : 0.7
        });
        acesLeft -= 1;
        t += 1350;
      }
    }
    const titles = [
      "SQUADRON ALERT",
      "IRON HORIZON",
      "TEMPEST SKIES",
      "ACE INTERCEPT",
      "OCEAN FURY"
    ];
    const title = titles[(wave - 2) % titles.length] ?? `WAVE ${wave}`;
    return { wave, title, events, speedMult, fireRateMult };
  }
  function clampRatio(v) {
    return Math.max(0.12, Math.min(0.88, v));
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    audio = new AudioManager();
    // Persistent state
    leaderboard = DEFAULT_LEADERBOARD.map((e) => ({ ...e }));
    highScore = DEFAULT_LEADERBOARD[0]?.score ?? 3500;
    lastInitials = "ACE";
    // Run state (reset in init/startRun)
    screen = "title";
    score = 0;
    lives = 3;
    wave = 1;
    waveTitle = "FIRST SORTIE";
    waveElapsedMs = 0;
    pendingEvents = [];
    waveSpeedMult = 1;
    waveFireMult = 1;
    waveTransitionMs = 0;
    invulnMs = 0;
    fireCooldownMs = 0;
    simPaused = false;
    playerAlive = true;
    gameOverDelayMs = 0;
    pendingGameOver = false;
    contrailTimerMs = 0;
    // World & entities
    oceanBg;
    cloudLayer;
    player;
    playerShadow;
    playerBullets;
    enemyBullets;
    enemies;
    telegraphGraphics;
    particleLayer;
    sparks = [];
    // Input
    cursors;
    wasd;
    pointerFiring = false;
    // UI & HUD
    hudContainer;
    scoreText;
    highScoreText;
    waveText;
    lifeIcons = [];
    muteBtn;
    muteText;
    waveBanner;
    waveBannerTitle;
    waveBannerSub;
    titleOverlay;
    scoreboard;
    hudPlates;
    // Scale constants
    PLAYER_TARGET_H = 132;
    SCOUT_TARGET_H = 112;
    BOMBER_TARGET_H = 64;
    ACE_TARGET_H = 74;
    constructor() {
      super("GameScene");
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.wave = 1;
      this.waveTitle = "FIRST SORTIE";
      this.waveElapsedMs = 0;
      this.pendingEvents = [];
      this.waveTransitionMs = 0;
      this.invulnMs = 0;
      this.fireCooldownMs = 0;
      this.simPaused = false;
      this.playerAlive = true;
      this.pendingGameOver = false;
      this.gameOverDelayMs = 0;
      this.contrailTimerMs = 0;
      this.pointerFiring = false;
      this.sparks = [];
      this.lifeIcons = [];
    }
    preload() {
      this.load.image("ocean_deep", "assets/backgrounds/ocean_deep.png");
      this.load.image("ocean_clouds", "assets/backgrounds/ocean_clouds.png");
      this.load.spritesheet("player_prop", "assets/sprites/player_plane_prop.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("player_static", "assets/sprites/player_plane.png");
      this.load.spritesheet("enemy_scout_fly", "assets/sprites/enemy_scout_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("enemy_bomber", "assets/sprites/enemy_bomber.png");
      this.load.image("enemy_ace", "assets/sprites/enemy_ace.png");
      this.load.image("player_bullet", "assets/sprites/player_bullet.png");
      this.load.image("enemy_bullet", "assets/sprites/enemy_bullet.png");
      this.load.spritesheet("explosion_anim", "assets/sprites/explosion_anim_4x4.png", {
        frameWidth: 1024,
        frameHeight: 1024
      });
    }
    create() {
      const { width, height } = this.scale;
      if (!this.anims.exists("player_spin")) {
        this.anims.create({
          key: "player_spin",
          frames: this.anims.generateFrameNumbers("player_prop", { start: 0, end: 3 }),
          frameRate: 24,
          repeat: -1
        });
      }
      if (!this.anims.exists("scout_spin")) {
        this.anims.create({
          key: "scout_spin",
          frames: this.anims.generateFrameNumbers("enemy_scout_fly", { start: 0, end: 23 }),
          frameRate: 16,
          repeat: -1
        });
      }
      if (!this.anims.exists("boom")) {
        this.anims.create({
          key: "boom",
          frames: this.anims.generateFrameNumbers("explosion_anim", { start: 0, end: 10 }),
          frameRate: 20,
          repeat: 0
        });
      }
      this.oceanBg = this.add.tileSprite(0, 0, width, height, "ocean_deep").setOrigin(0, 0).setDepth(0);
      this.cloudLayer = this.add.tileSprite(0, 0, width, height, "ocean_clouds").setOrigin(0, 0).setAlpha(0.75).setDepth(2);
      this.particleLayer = this.add.graphics().setDepth(15);
      this.telegraphGraphics = this.add.graphics().setDepth(25);
      const playerScale = this.PLAYER_TARGET_H / 256;
      this.playerShadow = this.add.image(width / 2 + 20, height * 0.8 + 26, "player_static").setScale(playerScale * 0.92).setTint(200998).setAlpha(0.32).setDepth(18);
      this.player = this.physics.add.sprite(width / 2, height * 0.8, "player_prop", 0).setScale(playerScale).setDepth(30);
      this.player.play("player_spin");
      this.player.setData("baseScale", playerScale);
      const pBody = this.player.body;
      pBody.setSize(64, 112, false);
      pBody.setOffset(96, 68);
      pBody.setAllowGravity(false);
      this.playerBullets = this.physics.add.group({
        maxSize: 80,
        runChildUpdate: false
      });
      this.enemyBullets = this.physics.add.group({
        maxSize: 100,
        runChildUpdate: false
      });
      this.enemies = this.physics.add.group({
        runChildUpdate: false
      });
      this.physics.add.overlap(
        this.playerBullets,
        this.enemies,
        this.onBulletHitEnemy,
        void 0,
        this
      );
      this.physics.add.overlap(
        this.player,
        this.enemies,
        this.onPlayerHitEnemy,
        void 0,
        this
      );
      this.physics.add.overlap(
        this.player,
        this.enemyBullets,
        this.onPlayerHitBullet,
        void 0,
        this
      );
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
      }
      const unlockOnce = () => {
        this.audio.unlock();
      };
      this.input.on("pointerdown", unlockOnce);
      this.input.keyboard?.on("keydown", unlockOnce);
      this.buildHud();
      this.buildWaveBanner();
      this.buildTitleOverlay();
      this.scoreboard = new ArcadeScoreboard(this, {
        onSave: (initials) => {
          this.lastInitials = initials;
          const entry = { initials, score: this.score, wave: this.wave };
          this.leaderboard = [...this.leaderboard, entry].sort((a, b) => b.score - a.score || b.wave - a.wave).slice(0, 5);
          this.highScore = Math.max(this.highScore, this.score);
          this.refreshHud();
          void saveLeaderboard(this.leaderboard);
        },
        onPlayAgain: () => {
          this.audio.playSfx("ui");
          this.startRun();
        },
        onTickSfx: () => this.audio.playSfx("ui")
      });
      this.audio.init(false);
      void this.hydratePersistentData();
      this.applyLayout(width, height);
      const onResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.scoreboard?.destroy();
        setTouchControls(false);
      });
      setTouchControls(false);
      this.registerWindowHandle();
    }
    async hydratePersistentData() {
      const [{ entries, highScore }, muted] = await Promise.all([
        loadLeaderboard(),
        loadMutedPreference()
      ]);
      this.leaderboard = entries;
      this.highScore = Math.max(this.highScore, highScore);
      this.audio.setMuted(muted);
      this.refreshMuteLabel();
      this.refreshHud();
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(200);
      this.hudPlates = this.add.graphics();
      this.scoreText = this.add.text(0, 0, "SCORE 000000", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "12px",
        color: "#ffffff"
      }).setOrigin(0, 0);
      this.highScoreText = this.add.text(0, 0, "HI 003500", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde047"
      }).setOrigin(0, 0);
      this.waveText = this.add.text(0, 0, "WAVE 1", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "12px",
        color: "#7dd3fc"
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([
        this.hudPlates,
        this.scoreText,
        this.highScoreText,
        this.waveText
      ]);
      for (let i = 0; i < 3; i++) {
        const icon = this.add.image(0, 0, "player_static").setScale(0.11).setOrigin(0.5);
        this.lifeIcons.push(icon);
        this.hudContainer.add(icon);
      }
      this.muteBtn = this.add.container(0, 0);
      const muteBg = this.add.rectangle(0, 0, 68, 32, 531773, 0.9).setStrokeStyle(2, 3718648, 0.85).setInteractive({ useHandCursor: true });
      this.muteText = this.add.text(0, 0, "SFX", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#bae6fd"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        const next = this.audio.toggleMute();
        void saveMutedPreference(next);
        this.refreshMuteLabel();
        if (!next) this.audio.playSfx("ui");
      });
      this.muteBtn.add([muteBg, this.muteText]);
      this.hudContainer.add(this.muteBtn);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.refreshHud();
    }
    buildWaveBanner() {
      this.waveBanner = this.add.container(0, 0).setDepth(210).setVisible(false);
      const bg = this.add.rectangle(0, 0, 320, 64, 465464, 0.88).setStrokeStyle(2, 16498468, 0.95);
      this.waveBannerTitle = this.add.text(0, -10, "WAVE 1", {
        fontFamily: "PressStart2P, monospace",
        fontSize: "18px",
        color: "#fde047"
      }).setOrigin(0.5);
      this.waveBannerSub = this.add.text(0, 16, "FIRST SORTIE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#bae6fd"
      }).setOrigin(0.5);
      this.waveBanner.add([bg, this.waveBannerTitle, this.waveBannerSub]);
      this.waveBanner.setScrollFactor(0, 0, true);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(300);
      this.rebuildTitleOverlay();
    }
    rebuildTitleOverlay() {
      if (!this.titleOverlay) return;
      this.titleOverlay.removeAll(true);
      const { width, height } = this.scale;
      const compact = width < 560 || height < 520;
      const shortH = height < 460;
      const cardW = Math.min(width - 32, compact ? 420 : 500);
      const cardH = shortH ? Math.min(height - 78, 264) : compact ? 290 : 320;
      const cy = shortH ? Math.round(58 + (height - 58) * 0.46) : Math.round(height * 0.43);
      const card = this.add.rectangle(width / 2, cy, cardW, cardH, 398894, 0.84).setStrokeStyle(3, 3718648, 0.95);
      const inner = this.add.rectangle(width / 2, cy, cardW - 12, cardH - 12, 0, 0).setStrokeStyle(1, 16498468, 0.55);
      const topY = cy - cardH / 2;
      const subtitle = this.add.text(width / 2, topY + (shortH ? 24 : 34), "OCEAN DOGFIGHT ARCADE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "11px" : "13px",
        fontStyle: "bold",
        color: "#7dd3fc"
      }).setOrigin(0.5);
      const title = this.add.text(width / 2, topY + (shortH ? 60 : 78), "SKYBOUND ACE", {
        fontFamily: "PressStart2P, monospace",
        fontSize: compact ? "21px" : "30px",
        color: "#fde047",
        stroke: "#0b1e3d",
        strokeThickness: 6
      }).setOrigin(0.5);
      const controlsLine = this.add.text(width / 2, topY + (shortH ? 104 : 144), "WASD / ARROWS TO FLY  \xB7  SPACE TO FIRE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "11px" : "13px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      const tipLine = this.add.text(width / 2, topY + (shortH ? 128 : 172), "DODGE DIVE BOMBERS \xB7 3 LIVES \xB7 SURVIVE WAVES", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "10px" : "12px",
        color: "#93c5fd"
      }).setOrigin(0.5);
      const btnW = shortH ? 184 : 210;
      const btnH = shortH ? 44 : 52;
      const btnY = topY + cardH - (shortH ? 58 : 74);
      const playBtnBg = this.add.rectangle(width / 2, btnY, btnW, btnH, 15357964, 1).setStrokeStyle(3, 16638023, 1).setInteractive({ useHandCursor: true });
      const playBtnLabel = this.add.text(width / 2, btnY, "PLAY", {
        fontFamily: "PressStart2P, monospace",
        fontSize: shortH ? "16px" : "18px",
        color: "#ffffff"
      }).setOrigin(0.5);
      playBtnBg.on("pointerover", () => {
        playBtnBg.setFillStyle(16347926, 1);
        playBtnBg.setScale(1.04);
        playBtnLabel.setScale(1.04);
      });
      playBtnBg.on("pointerout", () => {
        playBtnBg.setFillStyle(15357964, 1);
        playBtnBg.setScale(1);
        playBtnLabel.setScale(1);
      });
      playBtnBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        this.audio.playSfx("ui");
        this.startRun();
      });
      const pressPrompt = this.add.text(width / 2, topY + cardH - (shortH ? 18 : 22), "PRESS SPACE OR CLICK PLAY", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        color: "#fde047"
      }).setOrigin(0.5);
      this.tweens.add({
        targets: pressPrompt,
        alpha: 0.35,
        duration: 620,
        yoyo: true,
        repeat: -1
      });
      this.titleOverlay.add([
        card,
        inner,
        subtitle,
        title,
        controlsLine,
        tipLine,
        playBtnBg,
        playBtnLabel,
        pressPrompt
      ]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    applyLayout(width, height) {
      if (this.oceanBg) {
        this.oceanBg.setSize(width, height);
      }
      if (this.cloudLayer) {
        this.cloudLayer.setSize(width, height);
      }
      const compact = width < 600;
      const pad = compact ? 10 : 16;
      const sw = compact ? 168 : 214;
      const sh = compact ? 42 : 46;
      const ww = compact ? 100 : 132;
      const lw = compact ? 112 : 136;
      if (this.hudPlates) {
        this.hudPlates.clear();
        this.hudPlates.fillStyle(398894, 0.84);
        this.hudPlates.lineStyle(2, 3718648, 0.92);
        this.hudPlates.fillRoundedRect(pad, pad, sw, sh, 6);
        this.hudPlates.strokeRoundedRect(pad, pad, sw, sh, 6);
        this.hudPlates.fillRoundedRect(width / 2 - ww / 2, pad, ww, 36, 6);
        this.hudPlates.strokeRoundedRect(width / 2 - ww / 2, pad, ww, 36, 6);
        this.hudPlates.fillRoundedRect(width - pad - lw, pad, lw, 38, 6);
        this.hudPlates.strokeRoundedRect(width - pad - lw, pad, lw, 38, 6);
      }
      if (this.scoreText) {
        this.scoreText.setPosition(pad + 10, pad + 8).setFontSize(compact ? "10px" : "12px");
        this.highScoreText.setPosition(pad + 10, pad + (compact ? 24 : 26)).setFontSize(compact ? "10px" : "12px");
      }
      if (this.waveText) {
        this.waveText.setPosition(width / 2, pad + 18).setFontSize(compact ? "10px" : "12px");
      }
      const spacing = compact ? 32 : 38;
      for (let i = 0; i < 3; i++) {
        this.lifeIcons[i]?.setPosition(
          width - pad - lw + 26 + i * spacing,
          pad + 19
        );
      }
      this.muteBtn?.setPosition(width - pad - 34, pad + 58);
      if (this.waveBanner) {
        this.waveBanner.setPosition(width / 2, pad + 76);
      }
      if (this.screen === "title") {
        this.rebuildTitleOverlay();
        if (this.player) {
          this.player.setPosition(
            import_phaser.default.Math.Clamp(this.player.x, 66, width - 66),
            Math.min(height - 62, Math.round(height * 0.81))
          );
        }
      } else if (this.player) {
        this.player.setPosition(
          import_phaser.default.Math.Clamp(this.player.x, 62, width - 62),
          import_phaser.default.Math.Clamp(this.player.y, 104, height - 60)
        );
      }
      this.scoreboard?.resize(width, height);
    }
    refreshMuteLabel() {
      if (!this.muteText) return;
      if (this.audio.muted) {
        this.muteText.setText("MUTE").setColor("#fb7185");
      } else {
        this.muteText.setText("SFX").setColor("#4ade80");
      }
    }
    refreshHud() {
      this.scoreText?.setText(`SCORE ${String(this.score).padStart(6, "0")}`);
      this.highScoreText?.setText(`HI ${String(Math.max(this.highScore, this.score)).padStart(6, "0")}`);
      this.waveText?.setText(`WAVE ${this.wave}`);
      for (let i = 0; i < 3; i++) {
        const icon = this.lifeIcons[i];
        if (!icon) continue;
        if (i < this.lives) {
          icon.setAlpha(1).clearTint();
        } else {
          icon.setAlpha(0.24).setTint(4674921);
        }
      }
    }
    startRun() {
      this.audio.unlock();
      this.audio.startBgm();
      this.scoreboard.hide();
      this.titleOverlay.setVisible(false);
      this.clearGroup(this.playerBullets);
      this.clearGroup(this.enemyBullets);
      this.clearGroup(this.enemies);
      this.telegraphGraphics.clear();
      this.sparks = [];
      const { width, height } = this.scale;
      const baseScale = this.player.getData("baseScale") || this.PLAYER_TARGET_H / 256;
      this.player.setPosition(width / 2, Math.round(height * 0.8)).setScale(baseScale).setAngle(0).setAlpha(1).setVisible(true).clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.player.play("player_spin", true);
      const pBody = this.player.body;
      pBody.enable = true;
      pBody.setVelocity(0, 0);
      this.playerShadow.setVisible(true).setAlpha(0.32);
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.wave = 1;
      this.invulnMs = 900;
      this.fireCooldownMs = 0;
      this.playerAlive = true;
      this.pendingGameOver = false;
      this.gameOverDelayMs = 0;
      this.simPaused = false;
      setTouchControls(true);
      this.beginWave(1);
      this.refreshHud();
    }
    clearGroup(group) {
      const children = [...group.getChildren()];
      for (const child of children) {
        child.destroy();
      }
    }
    beginWave(waveNum) {
      const plan = buildWavePlan(waveNum);
      this.wave = plan.wave;
      this.waveTitle = plan.title;
      this.pendingEvents = [...plan.events];
      this.waveSpeedMult = plan.speedMult;
      this.waveFireMult = plan.fireRateMult;
      this.waveElapsedMs = 0;
      this.waveTransitionMs = 0;
      this.waveBannerTitle.setText(`WAVE ${this.wave}`);
      this.waveBannerSub.setText(this.waveTitle);
      this.waveBanner.setVisible(true).setAlpha(0).setScale(0.88);
      this.tweens.killTweensOf(this.waveBanner);
      this.tweens.add({
        targets: this.waveBanner,
        alpha: 1,
        scale: 1,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          this.time.delayedCall(1250, () => {
            if (!this.waveBanner || !this.waveBanner.visible) return;
            this.tweens.add({
              targets: this.waveBanner,
              alpha: 0,
              duration: 300,
              onComplete: () => this.waveBanner?.setVisible(false)
            });
          });
        }
      });
      if (waveNum > 1) {
        this.audio.playSfx("wave");
      }
      this.refreshHud();
    }
    update(_time, delta) {
      if (this.simPaused) return;
      const dtMs = Math.min(delta, 50);
      this.stepSimulation(dtMs);
    }
    stepSimulation(dtMs) {
      const dt = dtMs / 1e3;
      const { width, height } = this.scale;
      const oceanSpeed = this.screen === "playing" ? 145 : 95;
      const cloudSpeed = this.screen === "playing" ? 215 : 135;
      this.oceanBg.tilePositionY -= oceanSpeed * dt;
      this.cloudLayer.tilePositionY -= cloudSpeed * dt;
      this.updateSparks(dt);
      if (this.screen === "title") {
        const t = this.time.now * 14e-4;
        const baseScale = this.player.getData("baseScale") || this.PLAYER_TARGET_H / 256;
        const tx = width / 2 + Math.sin(t) * Math.min(110, width * 0.22);
        const ty = Math.min(height - 64, Math.round(height * 0.81)) + Math.cos(t * 2) * 12;
        const vx = Math.cos(t);
        this.player.setPosition(tx, ty);
        this.player.setAngle(vx * 9);
        this.player.setScale(baseScale * (1 - 0.1 * Math.abs(vx)), baseScale);
        this.syncPlayerShadow();
        if (this.wasd?.space && import_phaser.default.Input.Keyboard.JustDown(this.wasd.space) || this.wasd?.enter && import_phaser.default.Input.Keyboard.JustDown(this.wasd.enter)) {
          this.audio.unlock();
          this.audio.playSfx("ui");
          this.startRun();
        }
        return;
      }
      if (this.screen === "gameover") {
        this.syncPlayerShadow();
        return;
      }
      if (this.pendingGameOver) {
        this.gameOverDelayMs -= dtMs;
        this.updateEnemies(dtMs, dt, width, height);
        this.updateBullets(width, height);
        if (this.gameOverDelayMs <= 0) {
          this.enterGameOver();
        }
        return;
      }
      this.handlePlayerControl(dtMs, dt, width, height);
      this.updateWaves(dtMs, width);
      this.updateEnemies(dtMs, dt, width, height);
      this.updateBullets(width, height);
      if (this.invulnMs > 0) {
        this.invulnMs = Math.max(0, this.invulnMs - dtMs);
        if (this.invulnMs === 0) {
          this.player.setAlpha(1);
        } else {
          this.player.setAlpha(Math.floor(this.invulnMs / 75) % 2 === 0 ? 0.35 : 1);
        }
      }
    }
    handlePlayerControl(dtMs, dt, width, height) {
      if (!this.playerAlive) return;
      let moveX = 0;
      let moveY = 0;
      if (this.cursors?.left.isDown || this.wasd?.left.isDown) moveX -= 1;
      if (this.cursors?.right.isDown || this.wasd?.right.isDown) moveX += 1;
      if (this.cursors?.up.isDown || this.wasd?.up.isDown) moveY -= 1;
      if (this.cursors?.down.isDown || this.wasd?.down.isDown) moveY += 1;
      let firePressed = Boolean(this.wasd?.space.isDown || this.pointerFiring);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.22) moveX += ax;
        if (Math.abs(ay) > 0.22) moveY += ay;
        if (pad.buttons[14]?.pressed) moveX -= 1;
        if (pad.buttons[15]?.pressed) moveX += 1;
        if (pad.buttons[12]?.pressed) moveY -= 1;
        if (pad.buttons[13]?.pressed) moveY += 1;
        if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed || pad.buttons[7]?.pressed) {
          firePressed = true;
        }
      }
      const mag = Math.hypot(moveX, moveY);
      if (mag > 1) {
        moveX /= mag;
        moveY /= mag;
      }
      const speed = 390;
      const body = this.player.body;
      body.setVelocity(moveX * speed, moveY * speed);
      const marginX = 62;
      const minY = 104;
      const maxY = height - 60;
      if (this.player.x < marginX) {
        this.player.x = marginX;
        if (body.velocity.x < 0) body.setVelocityX(0);
      } else if (this.player.x > width - marginX) {
        this.player.x = width - marginX;
        if (body.velocity.x > 0) body.setVelocityX(0);
      }
      if (this.player.y < minY) {
        this.player.y = minY;
        if (body.velocity.y < 0) body.setVelocityY(0);
      } else if (this.player.y > maxY) {
        this.player.y = maxY;
        if (body.velocity.y > 0) body.setVelocityY(0);
      }
      const baseScale = this.player.getData("baseScale") || this.PLAYER_TARGET_H / 256;
      const targetAngle = moveX * 12;
      const targetScaleX = baseScale * (1 - 0.14 * Math.abs(moveX));
      this.player.angle = import_phaser.default.Math.Linear(this.player.angle, targetAngle, Math.min(1, dt * 14));
      this.player.scaleX = import_phaser.default.Math.Linear(this.player.scaleX, targetScaleX, Math.min(1, dt * 14));
      this.player.scaleY = baseScale;
      this.syncPlayerShadow();
      this.contrailTimerMs -= dtMs;
      if (this.contrailTimerMs <= 0) {
        this.contrailTimerMs = 55;
        this.sparks.push(
          {
            x: this.player.x - 54,
            y: this.player.y + 14,
            vx: (Math.random() - 0.5) * 14,
            vy: 120 + Math.random() * 40,
            life: 0.24,
            maxLife: 0.24,
            radius: 3.2,
            color: 14742270
          },
          {
            x: this.player.x + 54,
            y: this.player.y + 14,
            vx: (Math.random() - 0.5) * 14,
            vy: 120 + Math.random() * 40,
            life: 0.24,
            maxLife: 0.24,
            radius: 3.2,
            color: 14742270
          }
        );
      }
      this.fireCooldownMs = Math.max(0, this.fireCooldownMs - dtMs);
      if (firePressed && this.fireCooldownMs <= 0) {
        this.firePlayerBullet();
        this.fireCooldownMs = 135;
      }
    }
    syncPlayerShadow() {
      if (!this.playerShadow || !this.player) return;
      this.playerShadow.setPosition(this.player.x + 20, this.player.y + 26).setAngle(this.player.angle).setScale(this.player.scaleX * 0.9, this.player.scaleY * 0.9).setVisible(this.player.visible);
    }
    firePlayerBullet() {
      const bullet = this.physics.add.sprite(this.player.x, this.player.y - 58, "player_bullet").setScale(0.22).setDepth(28);
      this.playerBullets.add(bullet);
      const body = bullet.body;
      body.setAllowGravity(false);
      body.setSize(64, 180, true);
      body.setVelocity(0, -760);
      for (let i = 0; i < 3; i++) {
        this.sparks.push({
          x: this.player.x + (Math.random() - 0.5) * 10,
          y: this.player.y - 60,
          vx: (Math.random() - 0.5) * 70,
          vy: -140 - Math.random() * 90,
          life: 0.12,
          maxLife: 0.12,
          radius: 3.2,
          color: 16707722
        });
      }
      this.audio.playSfx("shoot");
    }
    updateWaves(dtMs, width) {
      this.waveElapsedMs += dtMs;
      while (this.pendingEvents.length > 0 && this.pendingEvents[0].delayMs <= this.waveElapsedMs) {
        const ev = this.pendingEvents.shift();
        this.spawnEnemy(ev.kind, ev.xRatio * width);
      }
      if (this.pendingEvents.length === 0 && this.enemies.countActive(true) === 0) {
        this.waveTransitionMs += dtMs;
        if (this.waveTransitionMs >= 850) {
          this.beginWave(this.wave + 1);
        }
      }
    }
    spawnEnemy(kind, x) {
      const margin = kind === "scout" ? 64 : 44;
      const clampedX = import_phaser.default.Math.Clamp(x, margin, this.scale.width - margin);
      let sprite;
      let meta;
      if (kind === "bomber") {
        const scale = this.BOMBER_TARGET_H / 256;
        sprite = this.physics.add.sprite(clampedX, -36, "enemy_bomber").setScale(scale).setDepth(26);
        this.enemies.add(sprite);
        const body = sprite.body;
        body.setAllowGravity(false);
        body.setSize(120, 160, true);
        body.setVelocity(0, 165 * this.waveSpeedMult);
        meta = {
          kind: "bomber",
          hp: 2,
          maxHp: 2,
          points: 250,
          baseScale: scale,
          spawnTime: this.time.now,
          baseX: clampedX,
          phase: Math.random() * Math.PI * 2,
          fireTimerMs: 99999,
          diveState: "approach",
          telegraphMs: 0
        };
      } else if (kind === "ace") {
        const scale = this.ACE_TARGET_H / 256;
        sprite = this.physics.add.sprite(clampedX, -42, "enemy_ace").setScale(scale).setDepth(27);
        this.enemies.add(sprite);
        const body = sprite.body;
        body.setAllowGravity(false);
        body.setSize(160, 150, true);
        body.setVelocity(0, 120 * this.waveSpeedMult);
        meta = {
          kind: "ace",
          hp: 3 + Math.floor(this.wave / 4),
          maxHp: 3 + Math.floor(this.wave / 4),
          points: 400,
          baseScale: scale,
          spawnTime: this.time.now,
          baseX: clampedX,
          phase: Math.random() * Math.PI * 2,
          fireTimerMs: 900 / this.waveFireMult,
          sweepDir: clampedX < this.scale.width / 2 ? 1 : -1
        };
      } else {
        const scale = this.SCOUT_TARGET_H / 256;
        sprite = this.physics.add.sprite(clampedX, -62, "enemy_scout_fly", 0).setScale(scale).setDepth(26);
        sprite.play("scout_spin");
        this.enemies.add(sprite);
        const body = sprite.body;
        body.setAllowGravity(false);
        body.setSize(184, 160, false);
        body.setOffset(36, 68);
        body.setVelocity(0, 155 * this.waveSpeedMult);
        meta = {
          kind: "scout",
          hp: 1,
          maxHp: 1,
          points: 100,
          baseScale: scale,
          spawnTime: this.time.now,
          baseX: clampedX,
          phase: Math.random() * Math.PI * 2,
          fireTimerMs: (950 + Math.random() * 1100) / this.waveFireMult
        };
      }
      sprite.setData("meta", meta);
    }
    updateEnemies(dtMs, dt, width, height) {
      this.telegraphGraphics.clear();
      const list = [...this.enemies.getChildren()];
      for (const enemy of list) {
        if (!enemy.active) continue;
        const meta = enemy.getData("meta");
        if (!meta) continue;
        const body = enemy.body;
        if (meta.kind === "scout") {
          meta.phase += dt * 2.6;
          const swayVx = Math.cos(meta.phase) * 95 * this.waveSpeedMult;
          body.setVelocity(swayVx, 155 * this.waveSpeedMult);
          enemy.setAngle(import_phaser.default.Math.Clamp(-swayVx * 0.08, -12, 12));
          meta.fireTimerMs -= dtMs;
          if (meta.fireTimerMs <= 0 && enemy.y > 40 && enemy.y < height * 0.65) {
            meta.fireTimerMs = (1650 + Math.random() * 900) / this.waveFireMult;
            this.fireEnemyBullet(enemy.x, enemy.y + 44, false);
          }
        } else if (meta.kind === "bomber") {
          if (meta.diveState === "approach") {
            if (enemy.y >= Math.min(155, height * 0.22)) {
              meta.diveState = "telegraph";
              meta.telegraphMs = 580;
              meta.targetX = this.player.x;
              meta.targetY = this.player.y;
              body.setVelocity(0, 18);
              this.audio.playSfx("telegraph");
            }
          } else if (meta.diveState === "telegraph") {
            meta.telegraphMs = (meta.telegraphMs ?? 0) - dtMs;
            if ((meta.telegraphMs ?? 0) > 360) {
              meta.targetX = this.player.x;
              meta.targetY = this.player.y;
            }
            const tx = meta.targetX ?? this.player.x;
            const ty = meta.targetY ?? this.player.y;
            const angleRad = Math.atan2(ty - enemy.y, tx - enemy.x);
            enemy.setRotation(angleRad - Math.PI / 2);
            const pulse = 0.6 + 0.4 * Math.sin(this.time.now * 0.036);
            const steps = 12;
            for (let s = 0; s < steps; s += 2) {
              const t0 = s / steps;
              const t1 = (s + 1) / steps;
              const x0 = import_phaser.default.Math.Linear(enemy.x, tx, t0);
              const y0 = import_phaser.default.Math.Linear(enemy.y, ty, t0);
              const x1 = import_phaser.default.Math.Linear(enemy.x, tx, t1);
              const y1 = import_phaser.default.Math.Linear(enemy.y, ty, t1);
              this.telegraphGraphics.lineStyle(4, 15680580, 0.85 * pulse);
              this.telegraphGraphics.beginPath();
              this.telegraphGraphics.moveTo(x0, y0);
              this.telegraphGraphics.lineTo(x1, y1);
              this.telegraphGraphics.strokePath();
              this.telegraphGraphics.lineStyle(1.6, 16707722, 0.95 * pulse);
              this.telegraphGraphics.beginPath();
              this.telegraphGraphics.moveTo(x0, y0);
              this.telegraphGraphics.lineTo(x1, y1);
              this.telegraphGraphics.strokePath();
            }
            const r = 20 + (1 - pulse) * 7;
            this.telegraphGraphics.lineStyle(3, 15680580, 0.95 * pulse);
            this.telegraphGraphics.strokeCircle(tx, ty, r);
            this.telegraphGraphics.lineStyle(2, 16707722, 0.95 * pulse);
            this.telegraphGraphics.beginPath();
            this.telegraphGraphics.moveTo(tx - r - 6, ty);
            this.telegraphGraphics.lineTo(tx - r + 5, ty);
            this.telegraphGraphics.moveTo(tx + r - 5, ty);
            this.telegraphGraphics.lineTo(tx + r + 6, ty);
            this.telegraphGraphics.moveTo(tx, ty - r - 6);
            this.telegraphGraphics.lineTo(tx, ty - r + 5);
            this.telegraphGraphics.moveTo(tx, ty + r - 5);
            this.telegraphGraphics.lineTo(tx, ty + r + 6);
            this.telegraphGraphics.strokePath();
            this.telegraphGraphics.fillStyle(15680580, 0.95);
            this.telegraphGraphics.fillCircle(enemy.x, enemy.y - 42, 11);
            this.telegraphGraphics.lineStyle(2, 16707722, 1);
            this.telegraphGraphics.strokeCircle(enemy.x, enemy.y - 42, 11);
            this.telegraphGraphics.fillStyle(16707722, 1);
            this.telegraphGraphics.fillRect(enemy.x - 2, enemy.y - 48, 4, 7);
            this.telegraphGraphics.fillRect(enemy.x - 2, enemy.y - 39, 4, 3);
            if ((meta.telegraphMs ?? 0) <= 0) {
              meta.diveState = "diving";
              const diveSpeed = 520 * Math.min(1.45, this.waveSpeedMult);
              meta.diveVx = Math.cos(angleRad) * diveSpeed;
              meta.diveVy = Math.sin(angleRad) * diveSpeed;
              body.setVelocity(meta.diveVx, meta.diveVy);
            }
          } else if (meta.diveState === "diving") {
            if (Math.random() < 0.6) {
              this.sparks.push({
                x: enemy.x + (Math.random() - 0.5) * 10,
                y: enemy.y,
                vx: (Math.random() - 0.5) * 30,
                vy: -60,
                life: 0.16,
                maxLife: 0.16,
                radius: 2.8,
                color: 16486972
              });
            }
          }
        } else if (meta.kind === "ace") {
          if (enemy.y < height * 0.24) {
            body.setVelocity(0, 120 * this.waveSpeedMult);
          } else {
            const dir = meta.sweepDir ?? 1;
            if (enemy.x < 56) meta.sweepDir = 1;
            if (enemy.x > width - 56) meta.sweepDir = -1;
            const vx = (meta.sweepDir ?? dir) * 125 * this.waveSpeedMult;
            body.setVelocity(vx, 34 * this.waveSpeedMult);
            enemy.setAngle(-vx * 0.06);
          }
          meta.fireTimerMs -= dtMs;
          if (meta.fireTimerMs <= 0 && enemy.y > 50 && enemy.y < height * 0.72) {
            meta.fireTimerMs = 1350 / this.waveFireMult;
            this.fireEnemyBullet(enemy.x - 18, enemy.y + 24, true, -55);
            this.fireEnemyBullet(enemy.x + 18, enemy.y + 24, true, 55);
          }
        }
        if (enemy.y > height + 85 || enemy.x < -95 || enemy.x > width + 95) {
          enemy.destroy();
        }
      }
    }
    fireEnemyBullet(x, y, aimed, xSpread = 0) {
      const bullet = this.physics.add.sprite(x, y, "enemy_bullet").setScale(0.085).setDepth(27);
      this.enemyBullets.add(bullet);
      const body = bullet.body;
      body.setAllowGravity(false);
      body.setCircle(84, 44, 44);
      const speed = 265 * Math.min(1.5, this.waveSpeedMult);
      if (aimed && this.playerAlive) {
        const ang = Math.atan2(this.player.y - y, this.player.x - x);
        body.setVelocity(Math.cos(ang) * speed + xSpread, Math.sin(ang) * speed);
      } else {
        body.setVelocity(xSpread, speed);
      }
    }
    updateBullets(width, height) {
      for (const b of [...this.playerBullets.getChildren()]) {
        if (b.y < -40) b.destroy();
      }
      for (const b of [...this.enemyBullets.getChildren()]) {
        if (b.y > height + 40 || b.y < -40 || b.x < -40 || b.x > width + 40) {
          b.destroy();
        }
      }
    }
    onBulletHitEnemy(bulletObj, enemyObj) {
      const bullet = bulletObj;
      const enemy = enemyObj;
      if (!bullet.active || !enemy.active) return;
      const meta = enemy.getData("meta");
      const bx = bullet.x;
      const by = bullet.y;
      bullet.destroy();
      if (!meta) return;
      meta.hp -= 1;
      for (let i = 0; i < 6; i++) {
        this.sparks.push({
          x: bx,
          y: by,
          vx: (Math.random() - 0.5) * 190,
          vy: (Math.random() - 0.5) * 190,
          life: 0.18,
          maxLife: 0.18,
          radius: 2.6,
          color: 16638023
        });
      }
      if (meta.hp > 0) {
        enemy.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
        this.time.delayedCall(65, () => {
          if (enemy.active) {
            enemy.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        });
        this.audio.playSfx("hit");
      } else {
        const ex = enemy.x;
        const ey = enemy.y;
        const pts = meta.points;
        const boomScale = meta.kind === "scout" ? 0.16 : 0.14;
        enemy.destroy();
        this.awardPoints(pts, ex, ey);
        this.spawnExplosion(ex, ey, boomScale);
        this.audio.playSfx("explode");
      }
    }
    onPlayerHitEnemy(_playerObj, enemyObj) {
      const enemy = enemyObj;
      if (!enemy.active || !this.playerAlive) return;
      const meta = enemy.getData("meta");
      const ex = enemy.x;
      const ey = enemy.y;
      const boomScale = meta?.kind === "scout" ? 0.16 : 0.12;
      enemy.destroy();
      this.spawnExplosion(ex, ey, boomScale);
      this.damagePlayer();
    }
    onPlayerHitBullet(_playerObj, bulletObj) {
      const bullet = bulletObj;
      if (!bullet.active || !this.playerAlive) return;
      const bx = bullet.x;
      const by = bullet.y;
      bullet.destroy();
      this.spawnExplosion(bx, by, 0.06);
      this.damagePlayer();
    }
    damagePlayer() {
      if (this.invulnMs > 0 || !this.playerAlive) return;
      this.lives = Math.max(0, this.lives - 1);
      this.refreshHud();
      this.audio.playSfx("playerHit");
      this.cameras.main.shake(180, 0.012);
      this.player.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
      this.time.delayedCall(90, () => {
        if (this.player.active) {
          this.player.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      });
      if (this.lives <= 0) {
        this.playerAlive = false;
        this.player.setVisible(false);
        this.playerShadow.setVisible(false);
        const pBody = this.player.body;
        pBody.enable = false;
        this.spawnExplosion(this.player.x, this.player.y, 0.18);
        this.audio.playSfx("explode");
        this.pendingGameOver = true;
        this.gameOverDelayMs = 680;
      } else {
        this.invulnMs = 2e3;
        this.spawnExplosion(this.player.x, this.player.y, 0.09);
      }
    }
    enterGameOver() {
      this.pendingGameOver = false;
      this.screen = "gameover";
      this.telegraphGraphics.clear();
      setTouchControls(false);
      this.audio.playSfx("gameover");
      this.scoreboard.show(this.score, this.wave, this.leaderboard, this.lastInitials);
    }
    awardPoints(points, x, y) {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.refreshHud();
      const popup = this.add.text(x, y - 10, `+${points}`, {
        fontFamily: "PressStart2P, monospace",
        fontSize: "12px",
        color: points >= 250 ? "#fde047" : "#ffffff",
        stroke: "#071a38",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(120);
      this.tweens.add({
        targets: popup,
        y: y - 42,
        alpha: 0,
        duration: 620,
        ease: "Cubic.easeOut",
        onComplete: () => popup.destroy()
      });
    }
    spawnExplosion(x, y, scale) {
      const boom = this.add.sprite(x, y, "explosion_anim", 0).setScale(scale).setDepth(60);
      boom.play("boom");
      boom.once(import_phaser.default.Animations.Events.ANIMATION_COMPLETE, () => {
        boom.destroy();
      });
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.28 + Math.random() * 0.18,
          maxLife: 0.45,
          radius: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? 16498468 : 16347926
        });
      }
    }
    updateSparks(dt) {
      this.particleLayer.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = Math.max(0, s.life / s.maxLife);
        this.particleLayer.fillStyle(s.color, alpha);
        this.particleLayer.fillCircle(s.x, s.y, s.radius * (0.4 + 0.6 * alpha));
      }
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            highScore: self.highScore,
            lives: self.lives,
            wave: self.wave,
            enemiesAlive: self.enemies ? self.enemies.countActive(true) : 0,
            muted: self.audio.muted,
            player: {
              x: Math.round(self.player?.x ?? 0),
              y: Math.round(self.player?.y ?? 0),
              invulnerable: self.invulnMs > 0
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 1e3 / 16.6667));
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(16.6667);
            self.physics.world.update(i * 16.6667, 16.6667);
          }
        },
        pause() {
          self.simPaused = true;
        },
        resume() {
          self.simPaused = false;
        },
        startRun() {
          self.startRun();
        }
      };
      window.game = handle;
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const nodes = renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const root = document.getElementById("game-root") ?? document.body;
    const w = root.clientWidth || window.innerWidth || 1280;
    const h = root.clientHeight || window.innerHeight || 720;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: w,
      height: h,
      backgroundColor: "#072244",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
        }
      },
      scene: [GameScene]
    });
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWxZU1NzSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3Njb3JlYm9hcmQudHMiLCAiLi4vc3JjL3dhdmVzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3QgcmVuZGVyZXIgPSBnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzoge1xuICAgICAgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xuICAgIH07XG4gIH07XG4gIGNvbnN0IG5vZGVzID0gcmVuZGVyZXI/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcblxuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4LCBnbywgZWwpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV0hO1xuICAgICAgcVszXSA9IDEgLSBxWzNdITtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XSE7XG4gICAgICBxWzddID0gMSAtIHFbN10hO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTIwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgZm9udHMgcmVhZHkgY2hlY2sgZmFpbHNcbiAgICB9XG4gIH1cblxuICBjb25zdCByb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtcm9vdCcpID8/IGRvY3VtZW50LmJvZHk7XG4gIGNvbnN0IHcgPSByb290LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGNvbnN0IGggPSByb290LmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHcsXG4gICAgaGVpZ2h0OiBoLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzIyNDQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLkNFTlRFUl9CT1RILFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBwaHlzaWNzOiB7XG4gICAgICBkZWZhdWx0OiAnYXJjYWRlJyxcbiAgICAgIGFyY2FkZToge1xuICAgICAgICBncmF2aXR5OiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgZGVidWc6IGZhbHNlLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChib290ZWRHYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChib290ZWRHYW1lKTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0dhbWVTY2VuZV0sXG4gIH0pO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIERFRkFVTFRfTEVBREVSQk9BUkQsXG4gIGxvYWRMZWFkZXJib2FyZCxcbiAgbG9hZE11dGVkUHJlZmVyZW5jZSxcbiAgc2F2ZUxlYWRlcmJvYXJkLFxuICBzYXZlTXV0ZWRQcmVmZXJlbmNlLFxuICBzZXRUb3VjaENvbnRyb2xzLFxufSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBBcmNhZGVTY29yZWJvYXJkIH0gZnJvbSAnLi4vc2NvcmVib2FyZCc7XG5pbXBvcnQgdHlwZSB7IEVuZW15S2luZCwgR2FtZUhhbmRsZSwgR2FtZVNjcmVlbiwgSGlnaFNjb3JlRW50cnkgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBidWlsZFdhdmVQbGFuLCB0eXBlIFdhdmVTcGF3bkV2ZW50IH0gZnJvbSAnLi4vd2F2ZXMnO1xuXG5pbnRlcmZhY2UgRW5lbXlNZXRhIHtcbiAga2luZDogRW5lbXlLaW5kO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICBwb2ludHM6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIHNwYXduVGltZTogbnVtYmVyO1xuICBiYXNlWDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBmaXJlVGltZXJNczogbnVtYmVyO1xuICAvLyBEaXZlIGJvbWJlciBzdGF0ZVxuICBkaXZlU3RhdGU/OiAnYXBwcm9hY2gnIHwgJ3RlbGVncmFwaCcgfCAnZGl2aW5nJztcbiAgdGVsZWdyYXBoTXM/OiBudW1iZXI7XG4gIHRhcmdldFg/OiBudW1iZXI7XG4gIHRhcmdldFk/OiBudW1iZXI7XG4gIGRpdmVWeD86IG51bWJlcjtcbiAgZGl2ZVZ5PzogbnVtYmVyO1xuICAvLyBBY2UgaG9yaXpvbnRhbCBzd2VlcFxuICBzd2VlcERpcj86IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG5cbiAgLy8gUGVyc2lzdGVudCBzdGF0ZVxuICBwcml2YXRlIGxlYWRlcmJvYXJkOiBIaWdoU2NvcmVFbnRyeVtdID0gREVGQVVMVF9MRUFERVJCT0FSRC5tYXAoKGUpID0+ICh7IC4uLmUgfSkpO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IERFRkFVTFRfTEVBREVSQk9BUkRbMF0/LnNjb3JlID8/IDM1MDA7XG4gIHByaXZhdGUgbGFzdEluaXRpYWxzID0gJ0FDRSc7XG5cbiAgLy8gUnVuIHN0YXRlIChyZXNldCBpbiBpbml0L3N0YXJ0UnVuKVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSB3YXZlVGl0bGUgPSAnRklSU1QgU09SVElFJztcbiAgcHJpdmF0ZSB3YXZlRWxhcHNlZE1zID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nRXZlbnRzOiBXYXZlU3Bhd25FdmVudFtdID0gW107XG4gIHByaXZhdGUgd2F2ZVNwZWVkTXVsdCA9IDE7XG4gIHByaXZhdGUgd2F2ZUZpcmVNdWx0ID0gMTtcbiAgcHJpdmF0ZSB3YXZlVHJhbnNpdGlvbk1zID0gMDtcbiAgcHJpdmF0ZSBpbnZ1bG5NcyA9IDA7XG4gIHByaXZhdGUgZmlyZUNvb2xkb3duTXMgPSAwO1xuICBwcml2YXRlIHNpbVBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBsYXllckFsaXZlID0gdHJ1ZTtcbiAgcHJpdmF0ZSBnYW1lT3ZlckRlbGF5TXMgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdHYW1lT3ZlciA9IGZhbHNlO1xuICBwcml2YXRlIGNvbnRyYWlsVGltZXJNcyA9IDA7XG5cbiAgLy8gV29ybGQgJiBlbnRpdGllc1xuICBwcml2YXRlIG9jZWFuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBjbG91ZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcGxheWVyITogUGhhc2VyLlBoeXNpY3MuQXJjYWRlLlNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF5ZXJTaGFkb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxheWVyQnVsbGV0cyE6IFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Hcm91cDtcbiAgcHJpdmF0ZSBlbmVteUJ1bGxldHMhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuR3JvdXA7XG4gIHByaXZhdGUgZW5lbWllcyE6IFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Hcm91cDtcbiAgcHJpdmF0ZSB0ZWxlZ3JhcGhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwYXJrczogQXJyYXk8e1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gICAgcmFkaXVzOiBudW1iZXI7XG4gICAgY29sb3I6IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkIToge1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlbnRlcjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBwb2ludGVyRmlyaW5nID0gZmFsc2U7XG5cbiAgLy8gVUkgJiBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpZ2hTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3YXZlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpZmVJY29uczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhdmVCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdhdmVCYW5uZXJUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhdmVCYW5uZXJTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjb3JlYm9hcmQhOiBBcmNhZGVTY29yZWJvYXJkO1xuICBwcml2YXRlIGh1ZFBsYXRlcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBTY2FsZSBjb25zdGFudHNcbiAgcHJpdmF0ZSByZWFkb25seSBQTEFZRVJfVEFSR0VUX0ggPSAxMzI7XG4gIHByaXZhdGUgcmVhZG9ubHkgU0NPVVRfVEFSR0VUX0ggPSAxMTI7XG4gIHByaXZhdGUgcmVhZG9ubHkgQk9NQkVSX1RBUkdFVF9IID0gNjQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgQUNFX1RBUkdFVF9IID0gNzQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLndhdmVUaXRsZSA9ICdGSVJTVCBTT1JUSUUnO1xuICAgIHRoaXMud2F2ZUVsYXBzZWRNcyA9IDA7XG4gICAgdGhpcy5wZW5kaW5nRXZlbnRzID0gW107XG4gICAgdGhpcy53YXZlVHJhbnNpdGlvbk1zID0gMDtcbiAgICB0aGlzLmludnVsbk1zID0gMDtcbiAgICB0aGlzLmZpcmVDb29sZG93bk1zID0gMDtcbiAgICB0aGlzLnNpbVBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucGxheWVyQWxpdmUgPSB0cnVlO1xuICAgIHRoaXMucGVuZGluZ0dhbWVPdmVyID0gZmFsc2U7XG4gICAgdGhpcy5nYW1lT3ZlckRlbGF5TXMgPSAwO1xuICAgIHRoaXMuY29udHJhaWxUaW1lck1zID0gMDtcbiAgICB0aGlzLnBvaW50ZXJGaXJpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMubGlmZUljb25zID0gW107XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fZGVlcCcsICdhc3NldHMvYmFja2dyb3VuZHMvb2NlYW5fZGVlcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29jZWFuX2Nsb3VkcycsICdhc3NldHMvYmFja2dyb3VuZHMvb2NlYW5fY2xvdWRzLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwbGF5ZXJfcHJvcCcsICdhc3NldHMvc3ByaXRlcy9wbGF5ZXJfcGxhbmVfcHJvcC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxheWVyX3N0YXRpYycsICdhc3NldHMvc3ByaXRlcy9wbGF5ZXJfcGxhbmUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2VuZW15X3Njb3V0X2ZseScsICdhc3NldHMvc3ByaXRlcy9lbmVteV9zY291dF9mbHlfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmVteV9ib21iZXInLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfYm9tYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lbXlfYWNlJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2FjZS5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgncGxheWVyX2J1bGxldCcsICdhc3NldHMvc3ByaXRlcy9wbGF5ZXJfYnVsbGV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lbXlfYnVsbGV0JywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2J1bGxldC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZXhwbG9zaW9uX2FuaW0nLCAnYXNzZXRzL3Nwcml0ZXMvZXhwbG9zaW9uX2FuaW1fNHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDEwMjQsXG4gICAgICBmcmFtZUhlaWdodDogMTAyNCxcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBFbnN1cmUgYW5pbWF0aW9ucyBleGlzdCAodGV4dHVyZXMgcGVyc2lzdCBhY3Jvc3MgcmVzdGFydHMsIGFuaW1hdGlvbnMgdG9vKVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3BsYXllcl9zcGluJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAncGxheWVyX3NwaW4nLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ3BsYXllcl9wcm9wJywgeyBzdGFydDogMCwgZW5kOiAzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDI0LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3Njb3V0X3NwaW4nKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdzY291dF9zcGluJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdlbmVteV9zY291dF9mbHknLCB7IHN0YXJ0OiAwLCBlbmQ6IDIzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDE2LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2Jvb20nKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdib29tJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdleHBsb3Npb25fYW5pbScsIHsgc3RhcnQ6IDAsIGVuZDogMTAgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMjAsXG4gICAgICAgIHJlcGVhdDogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNjcm9sbGluZyBvY2VhbiBsYXllcnNcbiAgICB0aGlzLm9jZWFuQmcgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgd2lkdGgsIGhlaWdodCwgJ29jZWFuX2RlZXAnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDApO1xuICAgIHRoaXMuY2xvdWRMYXllciA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAnb2NlYW5fY2xvdWRzJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRBbHBoYSgwLjc1KVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgdGhpcy5wYXJ0aWNsZUxheWVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gUGxheWVyIHNoYWRvdyArIHBsYW5lXG4gICAgY29uc3QgcGxheWVyU2NhbGUgPSB0aGlzLlBMQVlFUl9UQVJHRVRfSCAvIDI1NjtcbiAgICB0aGlzLnBsYXllclNoYWRvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uod2lkdGggLyAyICsgMjAsIGhlaWdodCAqIDAuOCArIDI2LCAncGxheWVyX3N0YXRpYycpXG4gICAgICAuc2V0U2NhbGUocGxheWVyU2NhbGUgKiAwLjkyKVxuICAgICAgLnNldFRpbnQoMHgwMzExMjYpXG4gICAgICAuc2V0QWxwaGEoMC4zMilcbiAgICAgIC5zZXREZXB0aCgxOCk7XG5cbiAgICB0aGlzLnBsYXllciA9IHRoaXMucGh5c2ljcy5hZGRcbiAgICAgIC5zcHJpdGUod2lkdGggLyAyLCBoZWlnaHQgKiAwLjgsICdwbGF5ZXJfcHJvcCcsIDApXG4gICAgICAuc2V0U2NhbGUocGxheWVyU2NhbGUpXG4gICAgICAuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMucGxheWVyLnBsYXkoJ3BsYXllcl9zcGluJyk7XG4gICAgdGhpcy5wbGF5ZXIuc2V0RGF0YSgnYmFzZVNjYWxlJywgcGxheWVyU2NhbGUpO1xuICAgIC8vIFRpZ2h0IGZhaXIgY29yZSBmdXNlbGFnZSBoaXRib3ggKHNvdXJjZSBwaXhlbHMgaW5zaWRlIDI1NngyNTYpXG4gICAgY29uc3QgcEJvZHkgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgIHBCb2R5LnNldFNpemUoNjQsIDExMiwgZmFsc2UpO1xuICAgIHBCb2R5LnNldE9mZnNldCg5NiwgNjgpO1xuICAgIHBCb2R5LnNldEFsbG93R3Jhdml0eShmYWxzZSk7XG5cbiAgICAvLyBQaHlzaWNzIGdyb3Vwc1xuICAgIHRoaXMucGxheWVyQnVsbGV0cyA9IHRoaXMucGh5c2ljcy5hZGQuZ3JvdXAoe1xuICAgICAgbWF4U2l6ZTogODAsXG4gICAgICBydW5DaGlsZFVwZGF0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5lbmVteUJ1bGxldHMgPSB0aGlzLnBoeXNpY3MuYWRkLmdyb3VwKHtcbiAgICAgIG1heFNpemU6IDEwMCxcbiAgICAgIHJ1bkNoaWxkVXBkYXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmVuZW1pZXMgPSB0aGlzLnBoeXNpY3MuYWRkLmdyb3VwKHtcbiAgICAgIHJ1bkNoaWxkVXBkYXRlOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIC8vIENvbGxpc2lvbnMgLyBPdmVybGFwc1xuICAgIHRoaXMucGh5c2ljcy5hZGQub3ZlcmxhcChcbiAgICAgIHRoaXMucGxheWVyQnVsbGV0cyxcbiAgICAgIHRoaXMuZW5lbWllcyxcbiAgICAgIHRoaXMub25CdWxsZXRIaXRFbmVteSBhcyBQaGFzZXIuVHlwZXMuUGh5c2ljcy5BcmNhZGUuQXJjYWRlUGh5c2ljc0NhbGxiYWNrLFxuICAgICAgdW5kZWZpbmVkLFxuICAgICAgdGhpc1xuICAgICk7XG4gICAgdGhpcy5waHlzaWNzLmFkZC5vdmVybGFwKFxuICAgICAgdGhpcy5wbGF5ZXIsXG4gICAgICB0aGlzLmVuZW1pZXMsXG4gICAgICB0aGlzLm9uUGxheWVySGl0RW5lbXkgYXMgUGhhc2VyLlR5cGVzLlBoeXNpY3MuQXJjYWRlLkFyY2FkZVBoeXNpY3NDYWxsYmFjayxcbiAgICAgIHVuZGVmaW5lZCxcbiAgICAgIHRoaXNcbiAgICApO1xuICAgIHRoaXMucGh5c2ljcy5hZGQub3ZlcmxhcChcbiAgICAgIHRoaXMucGxheWVyLFxuICAgICAgdGhpcy5lbmVteUJ1bGxldHMsXG4gICAgICB0aGlzLm9uUGxheWVySGl0QnVsbGV0IGFzIFBoYXNlci5UeXBlcy5QaHlzaWNzLkFyY2FkZS5BcmNhZGVQaHlzaWNzQ2FsbGJhY2ssXG4gICAgICB1bmRlZmluZWQsXG4gICAgICB0aGlzXG4gICAgKTtcblxuICAgIC8vIElucHV0XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy53YXNkID0ge1xuICAgICAgICB1cDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGxlZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgcmlnaHQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIGVudGVyOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgZ2VzdHVyZSBhbnl3aGVyZVxuICAgIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIH07XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuXG4gICAgLy8gQnVpbGQgSFVELCBXYXZlIEJhbm5lciwgVGl0bGUgT3ZlcmxheSwgU2NvcmVib2FyZFxuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLmJ1aWxkV2F2ZUJhbm5lcigpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLnNjb3JlYm9hcmQgPSBuZXcgQXJjYWRlU2NvcmVib2FyZCh0aGlzLCB7XG4gICAgICBvblNhdmU6IChpbml0aWFscykgPT4ge1xuICAgICAgICB0aGlzLmxhc3RJbml0aWFscyA9IGluaXRpYWxzO1xuICAgICAgICBjb25zdCBlbnRyeTogSGlnaFNjb3JlRW50cnkgPSB7IGluaXRpYWxzLCBzY29yZTogdGhpcy5zY29yZSwgd2F2ZTogdGhpcy53YXZlIH07XG4gICAgICAgIHRoaXMubGVhZGVyYm9hcmQgPSBbLi4udGhpcy5sZWFkZXJib2FyZCwgZW50cnldXG4gICAgICAgICAgLnNvcnQoKGEsIGIpID0+IGIuc2NvcmUgLSBhLnNjb3JlIHx8IGIud2F2ZSAtIGEud2F2ZSlcbiAgICAgICAgICAuc2xpY2UoMCwgNSk7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgdm9pZCBzYXZlTGVhZGVyYm9hcmQodGhpcy5sZWFkZXJib2FyZCk7XG4gICAgICB9LFxuICAgICAgb25QbGF5QWdhaW46ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgICAgICB0aGlzLnN0YXJ0UnVuKCk7XG4gICAgICB9LFxuICAgICAgb25UaWNrU2Z4OiAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpJyksXG4gICAgfSk7XG5cbiAgICAvLyBMb2FkIGF1ZGlvICYgcGVyc2lzdGVudCBsZWFkZXJib2FyZCBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB0aGlzLmF1ZGlvLmluaXQoZmFsc2UpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlUGVyc2lzdGVudERhdGEoKTtcblxuICAgIC8vIExheW91dCAmIHJlc2l6ZSBoYW5kbGluZ1xuICAgIHRoaXMuYXBwbHlMYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBDbGVhbiB1cCBsaXN0ZW5lcnMgJiB0b3VjaCBjb250cm9scyBvbiBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuc2NvcmVib2FyZD8uZGVzdHJveSgpO1xuICAgICAgc2V0VG91Y2hDb250cm9scyhmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3VjaCBjb250cm9scyBoaWRkZW4gb24gdGl0bGUgc2NyZWVuXG4gICAgc2V0VG91Y2hDb250cm9scyhmYWxzZSk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVBlcnNpc3RlbnREYXRhKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IFt7IGVudHJpZXMsIGhpZ2hTY29yZSB9LCBtdXRlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkTGVhZGVyYm9hcmQoKSxcbiAgICAgIGxvYWRNdXRlZFByZWZlcmVuY2UoKSxcbiAgICBdKTtcbiAgICB0aGlzLmxlYWRlcmJvYXJkID0gZW50cmllcztcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBoaWdoU2NvcmUpO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobXV0ZWQpO1xuICAgIHRoaXMucmVmcmVzaE11dGVMYWJlbCgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMDApO1xuXG4gICAgdGhpcy5odWRQbGF0ZXMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwMDAwMDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLmhpZ2hTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hJIDAwMzUwMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLndhdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRQbGF0ZXMsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuaGlnaFNjb3JlVGV4dCxcbiAgICAgIHRoaXMud2F2ZVRleHQsXG4gICAgXSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGF5ZXJfc3RhdGljJykuc2V0U2NhbGUoMC4xMSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmxpZmVJY29ucy5wdXNoKGljb24pO1xuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKGljb24pO1xuICAgIH1cblxuICAgIC8vIE11dGUgdG9nZ2xlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA2OCwgMzIsIDB4MDgxZDNkLCAwLjkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzOGJkZjgsIDAuODUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBtdXRlQmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB2b2lkIHNhdmVNdXRlZFByZWZlcmVuY2UobmV4dCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlTGFiZWwoKTtcbiAgICAgIGlmICghbmV4dCkgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGQoW211dGVCZywgdGhpcy5tdXRlVGV4dF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLm11dGVCdG4pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdhdmVCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlQmFubmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIxMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAzMjAsIDY0LCAweDA3MWEzOCwgMC44OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZiYmYyNCwgMC45NSk7XG4gICAgdGhpcy53YXZlQmFubmVyVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCAnV0FWRSAxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLndhdmVCYW5uZXJTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTYsICdGSVJTVCBTT1JUSUUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53YXZlQmFubmVyLmFkZChbYmcsIHRoaXMud2F2ZUJhbm5lclRpdGxlLCB0aGlzLndhdmVCYW5uZXJTdWJdKTtcbiAgICB0aGlzLndhdmVCYW5uZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMDApO1xuICAgIHRoaXMucmVidWlsZFRpdGxlT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkpIHJldHVybjtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDU2MCB8fCBoZWlnaHQgPCA1MjA7XG4gICAgY29uc3Qgc2hvcnRIID0gaGVpZ2h0IDwgNDYwO1xuXG4gICAgLy8gU3VidGxlIHRvcC9jZW50ZXIgdmlnbmV0dGUgcGxhdGUgc28gbGl2ZSBvY2VhbiArIHBsYW5lIHN0YXkgdmlzaWJsZVxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4od2lkdGggLSAzMiwgY29tcGFjdCA/IDQyMCA6IDUwMCk7XG4gICAgY29uc3QgY2FyZEggPSBzaG9ydEggPyBNYXRoLm1pbihoZWlnaHQgLSA3OCwgMjY0KSA6IGNvbXBhY3QgPyAyOTAgOiAzMjA7XG4gICAgY29uc3QgY3kgPSBzaG9ydEggPyBNYXRoLnJvdW5kKDU4ICsgKGhlaWdodCAtIDU4KSAqIDAuNDYpIDogTWF0aC5yb3VuZChoZWlnaHQgKiAwLjQzKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGN5LCBjYXJkVywgY2FyZEgsIDB4MDYxNjJlLCAwLjg0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhiZGY4LCAwLjk1KTtcbiAgICBjb25zdCBpbm5lciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiwgY3ksIGNhcmRXIC0gMTIsIGNhcmRIIC0gMTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ZmJiZjI0LCAwLjU1KTtcblxuICAgIGNvbnN0IHRvcFkgPSBjeSAtIGNhcmRIIC8gMjtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgdG9wWSArIChzaG9ydEggPyAyNCA6IDM0KSwgJ09DRUFOIERPR0ZJR0hUIEFSQ0FERScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIHRvcFkgKyAoc2hvcnRIID8gNjAgOiA3OCksICdTS1lCT1VORCBBQ0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIxcHgnIDogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMGIxZTNkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvbnRyb2xzTGluZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIHRvcFkgKyAoc2hvcnRIID8gMTA0IDogMTQ0KSwgJ1dBU0QgLyBBUlJPV1MgVE8gRkxZICBcdTAwQjcgIFNQQUNFIFRPIEZJUkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGlwTGluZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIHRvcFkgKyAoc2hvcnRIID8gMTI4IDogMTcyKSwgJ0RPREdFIERJVkUgQk9NQkVSUyBcdTAwQjcgMyBMSVZFUyBcdTAwQjcgU1VSVklWRSBXQVZFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM5M2M1ZmQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFByaW1hcnkgUExBWSBidXR0b25cbiAgICBjb25zdCBidG5XID0gc2hvcnRIID8gMTg0IDogMjEwO1xuICAgIGNvbnN0IGJ0bkggPSBzaG9ydEggPyA0NCA6IDUyO1xuICAgIGNvbnN0IGJ0blkgPSB0b3BZICsgY2FyZEggLSAoc2hvcnRIID8gNTggOiA3NCk7XG4gICAgY29uc3QgcGxheUJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBidG5ZLCBidG5XLCBidG5ILCAweGVhNTgwYywgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZkZTA0NywgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgcGxheUJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgYnRuWSwgJ1BMQVknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBzaG9ydEggPyAnMTZweCcgOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgcGxheUJ0bkJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIHBsYXlCdG5CZy5zZXRGaWxsU3R5bGUoMHhmOTczMTYsIDEpO1xuICAgICAgcGxheUJ0bkJnLnNldFNjYWxlKDEuMDQpO1xuICAgICAgcGxheUJ0bkxhYmVsLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIHBsYXlCdG5CZy5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHBsYXlCdG5CZy5zZXRGaWxsU3R5bGUoMHhlYTU4MGMsIDEpO1xuICAgICAgcGxheUJ0bkJnLnNldFNjYWxlKDEpO1xuICAgICAgcGxheUJ0bkxhYmVsLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIHBsYXlCdG5CZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWknKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHByZXNzUHJvbXB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgdG9wWSArIGNhcmRIIC0gKHNob3J0SCA/IDE4IDogMjIpLCAnUFJFU1MgU1BBQ0UgT1IgQ0xJQ0sgUExBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHByZXNzUHJvbXB0LFxuICAgICAgYWxwaGE6IDAuMzUsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW1xuICAgICAgY2FyZCxcbiAgICAgIGlubmVyLFxuICAgICAgc3VidGl0bGUsXG4gICAgICB0aXRsZSxcbiAgICAgIGNvbnRyb2xzTGluZSxcbiAgICAgIHRpcExpbmUsXG4gICAgICBwbGF5QnRuQmcsXG4gICAgICBwbGF5QnRuTGFiZWwsXG4gICAgICBwcmVzc1Byb21wdCxcbiAgICBdKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub2NlYW5CZykge1xuICAgICAgdGhpcy5vY2VhbkJnLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNsb3VkTGF5ZXIpIHtcbiAgICAgIHRoaXMuY2xvdWRMYXllci5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDYwMDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBzdyA9IGNvbXBhY3QgPyAxNjggOiAyMTQ7XG4gICAgY29uc3Qgc2ggPSBjb21wYWN0ID8gNDIgOiA0NjtcbiAgICBjb25zdCB3dyA9IGNvbXBhY3QgPyAxMDAgOiAxMzI7XG4gICAgY29uc3QgbHcgPSBjb21wYWN0ID8gMTEyIDogMTM2O1xuXG4gICAgaWYgKHRoaXMuaHVkUGxhdGVzKSB7XG4gICAgICB0aGlzLmh1ZFBsYXRlcy5jbGVhcigpO1xuICAgICAgdGhpcy5odWRQbGF0ZXMuZmlsbFN0eWxlKDB4MDYxNjJlLCAwLjg0KTtcbiAgICAgIHRoaXMuaHVkUGxhdGVzLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC45Mik7XG5cbiAgICAgIC8vIFNjb3JlIHBsYXRlXG4gICAgICB0aGlzLmh1ZFBsYXRlcy5maWxsUm91bmRlZFJlY3QocGFkLCBwYWQsIHN3LCBzaCwgNik7XG4gICAgICB0aGlzLmh1ZFBsYXRlcy5zdHJva2VSb3VuZGVkUmVjdChwYWQsIHBhZCwgc3csIHNoLCA2KTtcblxuICAgICAgLy8gV2F2ZSBwbGF0ZVxuICAgICAgdGhpcy5odWRQbGF0ZXMuZmlsbFJvdW5kZWRSZWN0KHdpZHRoIC8gMiAtIHd3IC8gMiwgcGFkLCB3dywgMzYsIDYpO1xuICAgICAgdGhpcy5odWRQbGF0ZXMuc3Ryb2tlUm91bmRlZFJlY3Qod2lkdGggLyAyIC0gd3cgLyAyLCBwYWQsIHd3LCAzNiwgNik7XG5cbiAgICAgIC8vIExpdmVzIHBsYXRlXG4gICAgICB0aGlzLmh1ZFBsYXRlcy5maWxsUm91bmRlZFJlY3Qod2lkdGggLSBwYWQgLSBsdywgcGFkLCBsdywgMzgsIDYpO1xuICAgICAgdGhpcy5odWRQbGF0ZXMuc3Ryb2tlUm91bmRlZFJlY3Qod2lkdGggLSBwYWQgLSBsdywgcGFkLCBsdywgMzgsIDYpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjb3JlVGV4dCkge1xuICAgICAgdGhpcy5zY29yZVRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKHBhZCArIDEwLCBwYWQgKyA4KVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgICB0aGlzLmhpZ2hTY29yZVRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKHBhZCArIDEwLCBwYWQgKyAoY29tcGFjdCA/IDI0IDogMjYpKVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2F2ZVRleHQpIHtcbiAgICAgIHRoaXMud2F2ZVRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgcGFkICsgMTgpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGFjaW5nID0gY29tcGFjdCA/IDMyIDogMzg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMubGlmZUljb25zW2ldPy5zZXRQb3NpdGlvbihcbiAgICAgICAgd2lkdGggLSBwYWQgLSBsdyArIDI2ICsgaSAqIHNwYWNpbmcsXG4gICAgICAgIHBhZCArIDE5XG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLm11dGVCdG4/LnNldFBvc2l0aW9uKHdpZHRoIC0gcGFkIC0gMzQsIHBhZCArIDU4KTtcblxuICAgIGlmICh0aGlzLndhdmVCYW5uZXIpIHtcbiAgICAgIHRoaXMud2F2ZUJhbm5lci5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIHBhZCArIDc2KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVidWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgICAgaWYgKHRoaXMucGxheWVyKSB7XG4gICAgICAgIHRoaXMucGxheWVyLnNldFBvc2l0aW9uKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyLngsIDY2LCB3aWR0aCAtIDY2KSxcbiAgICAgICAgICBNYXRoLm1pbihoZWlnaHQgLSA2MiwgTWF0aC5yb3VuZChoZWlnaHQgKiAwLjgxKSlcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGxheWVyKSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRQb3NpdGlvbihcbiAgICAgICAgUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXIueCwgNjIsIHdpZHRoIC0gNjIpLFxuICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllci55LCAxMDQsIGhlaWdodCAtIDYwKVxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnNjb3JlYm9hcmQ/LnJlc2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaE11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubXV0ZVRleHQpIHJldHVybjtcbiAgICBpZiAodGhpcy5hdWRpby5tdXRlZCkge1xuICAgICAgdGhpcy5tdXRlVGV4dC5zZXRUZXh0KCdNVVRFJykuc2V0Q29sb3IoJyNmYjcxODUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tdXRlVGV4dC5zZXRUZXh0KCdTRlgnKS5zZXRDb2xvcignIzRhZGU4MCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dD8uc2V0VGV4dChgU0NPUkUgJHtTdHJpbmcodGhpcy5zY29yZSkucGFkU3RhcnQoNiwgJzAnKX1gKTtcbiAgICB0aGlzLmhpZ2hTY29yZVRleHQ/LnNldFRleHQoYEhJICR7U3RyaW5nKE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSkucGFkU3RhcnQoNiwgJzAnKX1gKTtcbiAgICB0aGlzLndhdmVUZXh0Py5zZXRUZXh0KGBXQVZFICR7dGhpcy53YXZlfWApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5saWZlSWNvbnNbaV07XG4gICAgICBpZiAoIWljb24pIGNvbnRpbnVlO1xuICAgICAgaWYgKGkgPCB0aGlzLmxpdmVzKSB7XG4gICAgICAgIGljb24uc2V0QWxwaGEoMSkuY2xlYXJUaW50KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpY29uLnNldEFscGhhKDAuMjQpLnNldFRpbnQoMHg0NzU1NjkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8uc3RhcnRCZ20oKTtcblxuICAgIHRoaXMuc2NvcmVib2FyZC5oaWRlKCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDbGVhciBhY3RpdmUgZW50aXRpZXNcbiAgICB0aGlzLmNsZWFyR3JvdXAodGhpcy5wbGF5ZXJCdWxsZXRzKTtcbiAgICB0aGlzLmNsZWFyR3JvdXAodGhpcy5lbmVteUJ1bGxldHMpO1xuICAgIHRoaXMuY2xlYXJHcm91cCh0aGlzLmVuZW1pZXMpO1xuICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9ICh0aGlzLnBsYXllci5nZXREYXRhKCdiYXNlU2NhbGUnKSBhcyBudW1iZXIpIHx8IHRoaXMuUExBWUVSX1RBUkdFVF9IIC8gMjU2O1xuICAgIHRoaXMucGxheWVyXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggLyAyLCBNYXRoLnJvdW5kKGhlaWdodCAqIDAuOCkpXG4gICAgICAuc2V0U2NhbGUoYmFzZVNjYWxlKVxuICAgICAgLnNldEFuZ2xlKDApXG4gICAgICAuc2V0QWxwaGEoMSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuY2xlYXJUaW50KClcbiAgICAgIC5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB0aGlzLnBsYXllci5wbGF5KCdwbGF5ZXJfc3BpbicsIHRydWUpO1xuICAgIGNvbnN0IHBCb2R5ID0gdGhpcy5wbGF5ZXIuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICBwQm9keS5lbmFibGUgPSB0cnVlO1xuICAgIHBCb2R5LnNldFZlbG9jaXR5KDAsIDApO1xuXG4gICAgdGhpcy5wbGF5ZXJTaGFkb3cuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgwLjMyKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMud2F2ZSA9IDE7XG4gICAgdGhpcy5pbnZ1bG5NcyA9IDkwMDtcbiAgICB0aGlzLmZpcmVDb29sZG93bk1zID0gMDtcbiAgICB0aGlzLnBsYXllckFsaXZlID0gdHJ1ZTtcbiAgICB0aGlzLnBlbmRpbmdHYW1lT3ZlciA9IGZhbHNlO1xuICAgIHRoaXMuZ2FtZU92ZXJEZWxheU1zID0gMDtcbiAgICB0aGlzLnNpbVBhdXNlZCA9IGZhbHNlO1xuXG4gICAgc2V0VG91Y2hDb250cm9scyh0cnVlKTtcbiAgICB0aGlzLmJlZ2luV2F2ZSgxKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJHcm91cChncm91cDogUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkdyb3VwKTogdm9pZCB7XG4gICAgY29uc3QgY2hpbGRyZW4gPSBbLi4uZ3JvdXAuZ2V0Q2hpbGRyZW4oKV07XG4gICAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgICAgY2hpbGQuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5XYXZlKHdhdmVOdW06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBsYW4gPSBidWlsZFdhdmVQbGFuKHdhdmVOdW0pO1xuICAgIHRoaXMud2F2ZSA9IHBsYW4ud2F2ZTtcbiAgICB0aGlzLndhdmVUaXRsZSA9IHBsYW4udGl0bGU7XG4gICAgdGhpcy5wZW5kaW5nRXZlbnRzID0gWy4uLnBsYW4uZXZlbnRzXTtcbiAgICB0aGlzLndhdmVTcGVlZE11bHQgPSBwbGFuLnNwZWVkTXVsdDtcbiAgICB0aGlzLndhdmVGaXJlTXVsdCA9IHBsYW4uZmlyZVJhdGVNdWx0O1xuICAgIHRoaXMud2F2ZUVsYXBzZWRNcyA9IDA7XG4gICAgdGhpcy53YXZlVHJhbnNpdGlvbk1zID0gMDtcblxuICAgIHRoaXMud2F2ZUJhbm5lclRpdGxlLnNldFRleHQoYFdBVkUgJHt0aGlzLndhdmV9YCk7XG4gICAgdGhpcy53YXZlQmFubmVyU3ViLnNldFRleHQodGhpcy53YXZlVGl0bGUpO1xuICAgIHRoaXMud2F2ZUJhbm5lci5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApLnNldFNjYWxlKDAuODgpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLndhdmVCYW5uZXIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLndhdmVCYW5uZXIsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTI1MCwgKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXZlQmFubmVyIHx8ICF0aGlzLndhdmVCYW5uZXIudmlzaWJsZSkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB0aGlzLndhdmVCYW5uZXIsXG4gICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAzMDAsXG4gICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLndhdmVCYW5uZXI/LnNldFZpc2libGUoZmFsc2UpLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBpZiAod2F2ZU51bSA+IDEpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2F2ZScpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHRNcyA9IE1hdGgubWluKGRlbHRhLCA1MCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdE1zKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHRNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBkdE1zIC8gMTAwMDtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBTY3JvbGwgZW5kbGVzcyBvY2VhbiBhbmQgcGFyYWxsYXggY2xvdWQgbGF5ZXJcbiAgICBjb25zdCBvY2VhblNwZWVkID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IDE0NSA6IDk1O1xuICAgIGNvbnN0IGNsb3VkU3BlZWQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gMjE1IDogMTM1O1xuICAgIHRoaXMub2NlYW5CZy50aWxlUG9zaXRpb25ZIC09IG9jZWFuU3BlZWQgKiBkdDtcbiAgICB0aGlzLmNsb3VkTGF5ZXIudGlsZVBvc2l0aW9uWSAtPSBjbG91ZFNwZWVkICogZHQ7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzIHJlZ2FyZGxlc3Mgb2Ygc3RhdGVcbiAgICB0aGlzLnVwZGF0ZVNwYXJrcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIGNydWlzZSBmaWd1cmUtOCBtb3Rpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCB0ID0gdGhpcy50aW1lLm5vdyAqIDAuMDAxNDtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9ICh0aGlzLnBsYXllci5nZXREYXRhKCdiYXNlU2NhbGUnKSBhcyBudW1iZXIpIHx8IHRoaXMuUExBWUVSX1RBUkdFVF9IIC8gMjU2O1xuICAgICAgY29uc3QgdHggPSB3aWR0aCAvIDIgKyBNYXRoLnNpbih0KSAqIE1hdGgubWluKDExMCwgd2lkdGggKiAwLjIyKTtcbiAgICAgIGNvbnN0IHR5ID0gTWF0aC5taW4oaGVpZ2h0IC0gNjQsIE1hdGgucm91bmQoaGVpZ2h0ICogMC44MSkpICsgTWF0aC5jb3ModCAqIDIpICogMTI7XG4gICAgICBjb25zdCB2eCA9IE1hdGguY29zKHQpO1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0UG9zaXRpb24odHgsIHR5KTtcbiAgICAgIHRoaXMucGxheWVyLnNldEFuZ2xlKHZ4ICogOSk7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZShiYXNlU2NhbGUgKiAoMSAtIDAuMSAqIE1hdGguYWJzKHZ4KSksIGJhc2VTY2FsZSk7XG4gICAgICB0aGlzLnN5bmNQbGF5ZXJTaGFkb3coKTtcblxuICAgICAgLy8gU3RhcnQgb24gU3BhY2Ugb3IgRW50ZXIgb24gdGl0bGUgc2NyZWVuXG4gICAgICBpZiAoXG4gICAgICAgICh0aGlzLndhc2Q/LnNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLndhc2Quc3BhY2UpKSB8fFxuICAgICAgICAodGhpcy53YXNkPy5lbnRlciAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy53YXNkLmVudGVyKSlcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc3luY1BsYXllclNoYWRvdygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBicmllZiBkZWxheSBhZnRlciBsb3NpbmcgZmluYWwgbGlmZSBzbyBwbGF5ZXIgc2VlcyBmaW5hbCBleHBsb3Npb25cbiAgICBpZiAodGhpcy5wZW5kaW5nR2FtZU92ZXIpIHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJEZWxheU1zIC09IGR0TXM7XG4gICAgICB0aGlzLnVwZGF0ZUVuZW1pZXMoZHRNcywgZHQsIHdpZHRoLCBoZWlnaHQpO1xuICAgICAgdGhpcy51cGRhdGVCdWxsZXRzKHdpZHRoLCBoZWlnaHQpO1xuICAgICAgaWYgKHRoaXMuZ2FtZU92ZXJEZWxheU1zIDw9IDApIHtcbiAgICAgICAgdGhpcy5lbnRlckdhbWVPdmVyKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGdhbWVwbGF5XG4gICAgdGhpcy5oYW5kbGVQbGF5ZXJDb250cm9sKGR0TXMsIGR0LCB3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLnVwZGF0ZVdhdmVzKGR0TXMsIHdpZHRoKTtcbiAgICB0aGlzLnVwZGF0ZUVuZW1pZXMoZHRNcywgZHQsIHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMudXBkYXRlQnVsbGV0cyh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmludnVsbk1zID4gMCkge1xuICAgICAgdGhpcy5pbnZ1bG5NcyA9IE1hdGgubWF4KDAsIHRoaXMuaW52dWxuTXMgLSBkdE1zKTtcbiAgICAgIGlmICh0aGlzLmludnVsbk1zID09PSAwKSB7XG4gICAgICAgIHRoaXMucGxheWVyLnNldEFscGhhKDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wbGF5ZXIuc2V0QWxwaGEoTWF0aC5mbG9vcih0aGlzLmludnVsbk1zIC8gNzUpICUgMiA9PT0gMCA/IDAuMzUgOiAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBsYXllckNvbnRyb2woZHRNczogbnVtYmVyLCBkdDogbnVtYmVyLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wbGF5ZXJBbGl2ZSkgcmV0dXJuO1xuXG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBsZXQgbW92ZVkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5sZWZ0LmlzRG93bikgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkPy5yaWdodC5pc0Rvd24pIG1vdmVYICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMud2FzZD8udXAuaXNEb3duKSBtb3ZlWSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMud2FzZD8uZG93bi5pc0Rvd24pIG1vdmVZICs9IDE7XG5cbiAgICBsZXQgZmlyZVByZXNzZWQgPSBCb29sZWFuKHRoaXMud2FzZD8uc3BhY2UuaXNEb3duIHx8IHRoaXMucG9pbnRlckZpcmluZyk7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4yMikgbW92ZVggKz0gYXg7XG4gICAgICBpZiAoTWF0aC5hYnMoYXkpID4gMC4yMikgbW92ZVkgKz0gYXk7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBtb3ZlWCAtPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgbW92ZVggKz0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQpIG1vdmVZIC09IDE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkKSBtb3ZlWSArPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzddPy5wcmVzc2VkKSB7XG4gICAgICAgIGZpcmVQcmVzc2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KG1vdmVYLCBtb3ZlWSk7XG4gICAgaWYgKG1hZyA+IDEpIHtcbiAgICAgIG1vdmVYIC89IG1hZztcbiAgICAgIG1vdmVZIC89IG1hZztcbiAgICB9XG5cbiAgICBjb25zdCBzcGVlZCA9IDM5MDtcbiAgICBjb25zdCBib2R5ID0gdGhpcy5wbGF5ZXIuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICBib2R5LnNldFZlbG9jaXR5KG1vdmVYICogc3BlZWQsIG1vdmVZICogc3BlZWQpO1xuXG4gICAgLy8gQ2xhbXAgdG8gcGxheWZpZWxkIGJvdW5kcyAocmVzcGVjdCB0b3AgSFVEIG1hcmdpbiBhbmQgMnggd2luZ3NwYW4pXG4gICAgY29uc3QgbWFyZ2luWCA9IDYyO1xuICAgIGNvbnN0IG1pblkgPSAxMDQ7XG4gICAgY29uc3QgbWF4WSA9IGhlaWdodCAtIDYwO1xuICAgIGlmICh0aGlzLnBsYXllci54IDwgbWFyZ2luWCkge1xuICAgICAgdGhpcy5wbGF5ZXIueCA9IG1hcmdpblg7XG4gICAgICBpZiAoYm9keS52ZWxvY2l0eS54IDwgMCkgYm9keS5zZXRWZWxvY2l0eVgoMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBsYXllci54ID4gd2lkdGggLSBtYXJnaW5YKSB7XG4gICAgICB0aGlzLnBsYXllci54ID0gd2lkdGggLSBtYXJnaW5YO1xuICAgICAgaWYgKGJvZHkudmVsb2NpdHkueCA+IDApIGJvZHkuc2V0VmVsb2NpdHlYKDApO1xuICAgIH1cbiAgICBpZiAodGhpcy5wbGF5ZXIueSA8IG1pblkpIHtcbiAgICAgIHRoaXMucGxheWVyLnkgPSBtaW5ZO1xuICAgICAgaWYgKGJvZHkudmVsb2NpdHkueSA8IDApIGJvZHkuc2V0VmVsb2NpdHlZKDApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wbGF5ZXIueSA+IG1heFkpIHtcbiAgICAgIHRoaXMucGxheWVyLnkgPSBtYXhZO1xuICAgICAgaWYgKGJvZHkudmVsb2NpdHkueSA+IDApIGJvZHkuc2V0VmVsb2NpdHlZKDApO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBiYW5raW5nL3RpbHRpbmcgYW5pbWF0aW9uIHdoZW4gc3RyYWZpbmcgbGVmdC9yaWdodFxuICAgIGNvbnN0IGJhc2VTY2FsZSA9ICh0aGlzLnBsYXllci5nZXREYXRhKCdiYXNlU2NhbGUnKSBhcyBudW1iZXIpIHx8IHRoaXMuUExBWUVSX1RBUkdFVF9IIC8gMjU2O1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gbW92ZVggKiAxMjtcbiAgICBjb25zdCB0YXJnZXRTY2FsZVggPSBiYXNlU2NhbGUgKiAoMSAtIDAuMTQgKiBNYXRoLmFicyhtb3ZlWCkpO1xuICAgIHRoaXMucGxheWVyLmFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucGxheWVyLmFuZ2xlLCB0YXJnZXRBbmdsZSwgTWF0aC5taW4oMSwgZHQgKiAxNCkpO1xuICAgIHRoaXMucGxheWVyLnNjYWxlWCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnBsYXllci5zY2FsZVgsIHRhcmdldFNjYWxlWCwgTWF0aC5taW4oMSwgZHQgKiAxNCkpO1xuICAgIHRoaXMucGxheWVyLnNjYWxlWSA9IGJhc2VTY2FsZTtcblxuICAgIHRoaXMuc3luY1BsYXllclNoYWRvdygpO1xuXG4gICAgLy8gU3VidGxlIHdpbmd0aXAgY29udHJhaWwgcHVmZnMgKGFsaWduZWQgdG8gMnggd2luZ3NwYW4pXG4gICAgdGhpcy5jb250cmFpbFRpbWVyTXMgLT0gZHRNcztcbiAgICBpZiAodGhpcy5jb250cmFpbFRpbWVyTXMgPD0gMCkge1xuICAgICAgdGhpcy5jb250cmFpbFRpbWVyTXMgPSA1NTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goXG4gICAgICAgIHtcbiAgICAgICAgICB4OiB0aGlzLnBsYXllci54IC0gNTQsXG4gICAgICAgICAgeTogdGhpcy5wbGF5ZXIueSArIDE0LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICB2eTogMTIwICsgTWF0aC5yYW5kb20oKSAqIDQwLFxuICAgICAgICAgIGxpZmU6IDAuMjQsXG4gICAgICAgICAgbWF4TGlmZTogMC4yNCxcbiAgICAgICAgICByYWRpdXM6IDMuMixcbiAgICAgICAgICBjb2xvcjogMHhlMGYyZmUsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB4OiB0aGlzLnBsYXllci54ICsgNTQsXG4gICAgICAgICAgeTogdGhpcy5wbGF5ZXIueSArIDE0LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgICB2eTogMTIwICsgTWF0aC5yYW5kb20oKSAqIDQwLFxuICAgICAgICAgIGxpZmU6IDAuMjQsXG4gICAgICAgICAgbWF4TGlmZTogMC4yNCxcbiAgICAgICAgICByYWRpdXM6IDMuMixcbiAgICAgICAgICBjb2xvcjogMHhlMGYyZmUsXG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQ29udGludW91cyBzaG9vdGluZyB3aGlsZSBTcGFjZSBpcyBoZWxkIChvciB0YXBwZWQpXG4gICAgdGhpcy5maXJlQ29vbGRvd25NcyA9IE1hdGgubWF4KDAsIHRoaXMuZmlyZUNvb2xkb3duTXMgLSBkdE1zKTtcbiAgICBpZiAoZmlyZVByZXNzZWQgJiYgdGhpcy5maXJlQ29vbGRvd25NcyA8PSAwKSB7XG4gICAgICB0aGlzLmZpcmVQbGF5ZXJCdWxsZXQoKTtcbiAgICAgIHRoaXMuZmlyZUNvb2xkb3duTXMgPSAxMzU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGxheWVyU2hhZG93KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wbGF5ZXJTaGFkb3cgfHwgIXRoaXMucGxheWVyKSByZXR1cm47XG4gICAgdGhpcy5wbGF5ZXJTaGFkb3dcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnBsYXllci54ICsgMjAsIHRoaXMucGxheWVyLnkgKyAyNilcbiAgICAgIC5zZXRBbmdsZSh0aGlzLnBsYXllci5hbmdsZSlcbiAgICAgIC5zZXRTY2FsZSh0aGlzLnBsYXllci5zY2FsZVggKiAwLjksIHRoaXMucGxheWVyLnNjYWxlWSAqIDAuOSlcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMucGxheWVyLnZpc2libGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXJlUGxheWVyQnVsbGV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1bGxldCA9IHRoaXMucGh5c2ljcy5hZGRcbiAgICAgIC5zcHJpdGUodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDU4LCAncGxheWVyX2J1bGxldCcpXG4gICAgICAuc2V0U2NhbGUoMC4yMilcbiAgICAgIC5zZXREZXB0aCgyOCk7XG4gICAgdGhpcy5wbGF5ZXJCdWxsZXRzLmFkZChidWxsZXQpO1xuICAgIGNvbnN0IGJvZHkgPSBidWxsZXQuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICBib2R5LnNldEFsbG93R3Jhdml0eShmYWxzZSk7XG4gICAgYm9keS5zZXRTaXplKDY0LCAxODAsIHRydWUpO1xuICAgIGJvZHkuc2V0VmVsb2NpdHkoMCwgLTc2MCk7XG5cbiAgICAvLyBDcmlzcCBtdXp6bGUgc3BhcmtzIGF0IHRoZSBub3NlIHNwaW5uZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IHRoaXMucGxheWVyLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgeTogdGhpcy5wbGF5ZXIueSAtIDYwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICAgIHZ5OiAtMTQwIC0gTWF0aC5yYW5kb20oKSAqIDkwLFxuICAgICAgICBsaWZlOiAwLjEyLFxuICAgICAgICBtYXhMaWZlOiAwLjEyLFxuICAgICAgICByYWRpdXM6IDMuMixcbiAgICAgICAgY29sb3I6IDB4ZmVmMDhhLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaG9vdCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXYXZlcyhkdE1zOiBudW1iZXIsIHdpZHRoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVFbGFwc2VkTXMgKz0gZHRNcztcblxuICAgIHdoaWxlIChcbiAgICAgIHRoaXMucGVuZGluZ0V2ZW50cy5sZW5ndGggPiAwICYmXG4gICAgICB0aGlzLnBlbmRpbmdFdmVudHNbMF0hLmRlbGF5TXMgPD0gdGhpcy53YXZlRWxhcHNlZE1zXG4gICAgKSB7XG4gICAgICBjb25zdCBldiA9IHRoaXMucGVuZGluZ0V2ZW50cy5zaGlmdCgpITtcbiAgICAgIHRoaXMuc3Bhd25FbmVteShldi5raW5kLCBldi54UmF0aW8gKiB3aWR0aCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGVuZGluZ0V2ZW50cy5sZW5ndGggPT09IDAgJiYgdGhpcy5lbmVtaWVzLmNvdW50QWN0aXZlKHRydWUpID09PSAwKSB7XG4gICAgICB0aGlzLndhdmVUcmFuc2l0aW9uTXMgKz0gZHRNcztcbiAgICAgIGlmICh0aGlzLndhdmVUcmFuc2l0aW9uTXMgPj0gODUwKSB7XG4gICAgICAgIHRoaXMuYmVnaW5XYXZlKHRoaXMud2F2ZSArIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FbmVteShraW5kOiBFbmVteUtpbmQsIHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1hcmdpbiA9IGtpbmQgPT09ICdzY291dCcgPyA2NCA6IDQ0O1xuICAgIGNvbnN0IGNsYW1wZWRYID0gUGhhc2VyLk1hdGguQ2xhbXAoeCwgbWFyZ2luLCB0aGlzLnNjYWxlLndpZHRoIC0gbWFyZ2luKTtcbiAgICBsZXQgc3ByaXRlOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICAgIGxldCBtZXRhOiBFbmVteU1ldGE7XG5cbiAgICBpZiAoa2luZCA9PT0gJ2JvbWJlcicpIHtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGhpcy5CT01CRVJfVEFSR0VUX0ggLyAyNTY7XG4gICAgICBzcHJpdGUgPSB0aGlzLnBoeXNpY3MuYWRkXG4gICAgICAgIC5zcHJpdGUoY2xhbXBlZFgsIC0zNiwgJ2VuZW15X2JvbWJlcicpXG4gICAgICAgIC5zZXRTY2FsZShzY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDI2KTtcbiAgICAgIHRoaXMuZW5lbWllcy5hZGQoc3ByaXRlKTtcbiAgICAgIGNvbnN0IGJvZHkgPSBzcHJpdGUuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICAgIGJvZHkuc2V0QWxsb3dHcmF2aXR5KGZhbHNlKTtcbiAgICAgIGJvZHkuc2V0U2l6ZSgxMjAsIDE2MCwgdHJ1ZSk7XG4gICAgICBib2R5LnNldFZlbG9jaXR5KDAsIDE2NSAqIHRoaXMud2F2ZVNwZWVkTXVsdCk7XG5cbiAgICAgIG1ldGEgPSB7XG4gICAgICAgIGtpbmQ6ICdib21iZXInLFxuICAgICAgICBocDogMixcbiAgICAgICAgbWF4SHA6IDIsXG4gICAgICAgIHBvaW50czogMjUwLFxuICAgICAgICBiYXNlU2NhbGU6IHNjYWxlLFxuICAgICAgICBzcGF3blRpbWU6IHRoaXMudGltZS5ub3csXG4gICAgICAgIGJhc2VYOiBjbGFtcGVkWCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZmlyZVRpbWVyTXM6IDk5OTk5LFxuICAgICAgICBkaXZlU3RhdGU6ICdhcHByb2FjaCcsXG4gICAgICAgIHRlbGVncmFwaE1zOiAwLFxuICAgICAgfTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdhY2UnKSB7XG4gICAgICBjb25zdCBzY2FsZSA9IHRoaXMuQUNFX1RBUkdFVF9IIC8gMjU2O1xuICAgICAgc3ByaXRlID0gdGhpcy5waHlzaWNzLmFkZFxuICAgICAgICAuc3ByaXRlKGNsYW1wZWRYLCAtNDIsICdlbmVteV9hY2UnKVxuICAgICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgyNyk7XG4gICAgICB0aGlzLmVuZW1pZXMuYWRkKHNwcml0ZSk7XG4gICAgICBjb25zdCBib2R5ID0gc3ByaXRlLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgICBib2R5LnNldEFsbG93R3Jhdml0eShmYWxzZSk7XG4gICAgICBib2R5LnNldFNpemUoMTYwLCAxNTAsIHRydWUpO1xuICAgICAgYm9keS5zZXRWZWxvY2l0eSgwLCAxMjAgKiB0aGlzLndhdmVTcGVlZE11bHQpO1xuXG4gICAgICBtZXRhID0ge1xuICAgICAgICBraW5kOiAnYWNlJyxcbiAgICAgICAgaHA6IDMgKyBNYXRoLmZsb29yKHRoaXMud2F2ZSAvIDQpLFxuICAgICAgICBtYXhIcDogMyArIE1hdGguZmxvb3IodGhpcy53YXZlIC8gNCksXG4gICAgICAgIHBvaW50czogNDAwLFxuICAgICAgICBiYXNlU2NhbGU6IHNjYWxlLFxuICAgICAgICBzcGF3blRpbWU6IHRoaXMudGltZS5ub3csXG4gICAgICAgIGJhc2VYOiBjbGFtcGVkWCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZmlyZVRpbWVyTXM6IDkwMCAvIHRoaXMud2F2ZUZpcmVNdWx0LFxuICAgICAgICBzd2VlcERpcjogY2xhbXBlZFggPCB0aGlzLnNjYWxlLndpZHRoIC8gMiA/IDEgOiAtMSxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGhpcy5TQ09VVF9UQVJHRVRfSCAvIDI1NjtcbiAgICAgIHNwcml0ZSA9IHRoaXMucGh5c2ljcy5hZGRcbiAgICAgICAgLnNwcml0ZShjbGFtcGVkWCwgLTYyLCAnZW5lbXlfc2NvdXRfZmx5JywgMClcbiAgICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoMjYpO1xuICAgICAgc3ByaXRlLnBsYXkoJ3Njb3V0X3NwaW4nKTtcbiAgICAgIHRoaXMuZW5lbWllcy5hZGQoc3ByaXRlKTtcbiAgICAgIGNvbnN0IGJvZHkgPSBzcHJpdGUuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICAgIGJvZHkuc2V0QWxsb3dHcmF2aXR5KGZhbHNlKTtcbiAgICAgIC8vIFNjYWxlZCB0byBtYXRjaCAyeCBzY291dCBmdXNlbGFnZSAmIHdpbmdzcGFuIChzb3VyY2UgcGl4ZWxzIGluc2lkZSAyNTZ4MjU2KVxuICAgICAgYm9keS5zZXRTaXplKDE4NCwgMTYwLCBmYWxzZSk7XG4gICAgICBib2R5LnNldE9mZnNldCgzNiwgNjgpO1xuICAgICAgYm9keS5zZXRWZWxvY2l0eSgwLCAxNTUgKiB0aGlzLndhdmVTcGVlZE11bHQpO1xuXG4gICAgICBtZXRhID0ge1xuICAgICAgICBraW5kOiAnc2NvdXQnLFxuICAgICAgICBocDogMSxcbiAgICAgICAgbWF4SHA6IDEsXG4gICAgICAgIHBvaW50czogMTAwLFxuICAgICAgICBiYXNlU2NhbGU6IHNjYWxlLFxuICAgICAgICBzcGF3blRpbWU6IHRoaXMudGltZS5ub3csXG4gICAgICAgIGJhc2VYOiBjbGFtcGVkWCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZmlyZVRpbWVyTXM6ICg5NTAgKyBNYXRoLnJhbmRvbSgpICogMTEwMCkgLyB0aGlzLndhdmVGaXJlTXVsdCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgc3ByaXRlLnNldERhdGEoJ21ldGEnLCBtZXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW5lbWllcyhkdE1zOiBudW1iZXIsIGR0OiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5jbGVhcigpO1xuICAgIGNvbnN0IGxpc3QgPSBbLi4udGhpcy5lbmVtaWVzLmdldENoaWxkcmVuKCldIGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5TcHJpdGVbXTtcblxuICAgIGZvciAoY29uc3QgZW5lbXkgb2YgbGlzdCkge1xuICAgICAgaWYgKCFlbmVteS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbWV0YSA9IGVuZW15LmdldERhdGEoJ21ldGEnKSBhcyBFbmVteU1ldGEgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoIW1ldGEpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYm9keSA9IGVuZW15LmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG5cbiAgICAgIGlmIChtZXRhLmtpbmQgPT09ICdzY291dCcpIHtcbiAgICAgICAgbWV0YS5waGFzZSArPSBkdCAqIDIuNjtcbiAgICAgICAgY29uc3Qgc3dheVZ4ID0gTWF0aC5jb3MobWV0YS5waGFzZSkgKiA5NSAqIHRoaXMud2F2ZVNwZWVkTXVsdDtcbiAgICAgICAgYm9keS5zZXRWZWxvY2l0eShzd2F5VngsIDE1NSAqIHRoaXMud2F2ZVNwZWVkTXVsdCk7XG4gICAgICAgIGVuZW15LnNldEFuZ2xlKFBoYXNlci5NYXRoLkNsYW1wKC1zd2F5VnggKiAwLjA4LCAtMTIsIDEyKSk7XG5cbiAgICAgICAgbWV0YS5maXJlVGltZXJNcyAtPSBkdE1zO1xuICAgICAgICBpZiAobWV0YS5maXJlVGltZXJNcyA8PSAwICYmIGVuZW15LnkgPiA0MCAmJiBlbmVteS55IDwgaGVpZ2h0ICogMC42NSkge1xuICAgICAgICAgIG1ldGEuZmlyZVRpbWVyTXMgPSAoMTY1MCArIE1hdGgucmFuZG9tKCkgKiA5MDApIC8gdGhpcy53YXZlRmlyZU11bHQ7XG4gICAgICAgICAgdGhpcy5maXJlRW5lbXlCdWxsZXQoZW5lbXkueCwgZW5lbXkueSArIDQ0LCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobWV0YS5raW5kID09PSAnYm9tYmVyJykge1xuICAgICAgICBpZiAobWV0YS5kaXZlU3RhdGUgPT09ICdhcHByb2FjaCcpIHtcbiAgICAgICAgICBpZiAoZW5lbXkueSA+PSBNYXRoLm1pbigxNTUsIGhlaWdodCAqIDAuMjIpKSB7XG4gICAgICAgICAgICBtZXRhLmRpdmVTdGF0ZSA9ICd0ZWxlZ3JhcGgnO1xuICAgICAgICAgICAgbWV0YS50ZWxlZ3JhcGhNcyA9IDU4MDtcbiAgICAgICAgICAgIG1ldGEudGFyZ2V0WCA9IHRoaXMucGxheWVyLng7XG4gICAgICAgICAgICBtZXRhLnRhcmdldFkgPSB0aGlzLnBsYXllci55O1xuICAgICAgICAgICAgYm9keS5zZXRWZWxvY2l0eSgwLCAxOCk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RlbGVncmFwaCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChtZXRhLmRpdmVTdGF0ZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgICBtZXRhLnRlbGVncmFwaE1zID0gKG1ldGEudGVsZWdyYXBoTXMgPz8gMCkgLSBkdE1zO1xuICAgICAgICAgIC8vIFRyYWNrIHBsYXllciBzbGlnaHRseSBmb3IgZmlyc3QgMjIwbXMgdGhlbiBsb2NrIG9udG8gdGFyZ2V0XG4gICAgICAgICAgaWYgKChtZXRhLnRlbGVncmFwaE1zID8/IDApID4gMzYwKSB7XG4gICAgICAgICAgICBtZXRhLnRhcmdldFggPSB0aGlzLnBsYXllci54O1xuICAgICAgICAgICAgbWV0YS50YXJnZXRZID0gdGhpcy5wbGF5ZXIueTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgdHggPSBtZXRhLnRhcmdldFggPz8gdGhpcy5wbGF5ZXIueDtcbiAgICAgICAgICBjb25zdCB0eSA9IG1ldGEudGFyZ2V0WSA/PyB0aGlzLnBsYXllci55O1xuICAgICAgICAgIGNvbnN0IGFuZ2xlUmFkID0gTWF0aC5hdGFuMih0eSAtIGVuZW15LnksIHR4IC0gZW5lbXkueCk7XG4gICAgICAgICAgLy8gU3ByaXRlIGZhY2VzIGRvd253YXJkICgrOTAgZGVnID0gUEkvMiksIHNvIHJvdGF0ZSByZWxhdGl2ZSB0byBkb3dud2FyZFxuICAgICAgICAgIGVuZW15LnNldFJvdGF0aW9uKGFuZ2xlUmFkIC0gTWF0aC5QSSAvIDIpO1xuXG4gICAgICAgICAgLy8gRHJhdyB1bm1pc3Rha2FibGUgdmlzdWFsIHRlbGVncmFwaDogYm9sZCBkYXNoZWQgdGFyZ2V0IGxpbmUgKyBwdWxzaW5nIGNyb3NzaGFpciByZXRpY2xlXG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAwLjYgKyAwLjQgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMzYpO1xuICAgICAgICAgIGNvbnN0IHN0ZXBzID0gMTI7XG4gICAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdGVwczsgcyArPSAyKSB7XG4gICAgICAgICAgICBjb25zdCB0MCA9IHMgLyBzdGVwcztcbiAgICAgICAgICAgIGNvbnN0IHQxID0gKHMgKyAxKSAvIHN0ZXBzO1xuICAgICAgICAgICAgY29uc3QgeDAgPSBQaGFzZXIuTWF0aC5MaW5lYXIoZW5lbXkueCwgdHgsIHQwKTtcbiAgICAgICAgICAgIGNvbnN0IHkwID0gUGhhc2VyLk1hdGguTGluZWFyKGVuZW15LnksIHR5LCB0MCk7XG4gICAgICAgICAgICBjb25zdCB4MSA9IFBoYXNlci5NYXRoLkxpbmVhcihlbmVteS54LCB0eCwgdDEpO1xuICAgICAgICAgICAgY29uc3QgeTEgPSBQaGFzZXIuTWF0aC5MaW5lYXIoZW5lbXkueSwgdHksIHQxKTtcbiAgICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVN0eWxlKDQsIDB4ZWY0NDQ0LCAwLjg1ICogcHVsc2UpO1xuICAgICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubW92ZVRvKHgwLCB5MCk7XG4gICAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmxpbmVUbyh4MSwgeTEpO1xuICAgICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVN0eWxlKDEuNiwgMHhmZWYwOGEsIDAuOTUgKiBwdWxzZSk7XG4gICAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVRvKHgxLCB5MSk7XG4gICAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gVGFyZ2V0IGNyb3NzaGFpciBvbiBsb2NrZWQgc3BvdFxuICAgICAgICAgIGNvbnN0IHIgPSAyMCArICgxIC0gcHVsc2UpICogNztcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweGVmNDQ0NCwgMC45NSAqIHB1bHNlKTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLnN0cm9rZUNpcmNsZSh0eCwgdHksIHIpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4ZmVmMDhhLCAwLjk1ICogcHVsc2UpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5tb3ZlVG8odHggLSByIC0gNiwgdHkpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVRvKHR4IC0gciArIDUsIHR5KTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLm1vdmVUbyh0eCArIHIgLSA1LCB0eSk7XG4gICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5saW5lVG8odHggKyByICsgNiwgdHkpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubW92ZVRvKHR4LCB0eSAtIHIgLSA2KTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmxpbmVUbyh0eCwgdHkgLSByICsgNSk7XG4gICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5tb3ZlVG8odHgsIHR5ICsgciAtIDUpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVRvKHR4LCB0eSArIHIgKyA2KTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAgIC8vIEJvbGQgd2FybmluZyBiYWRnZSBhYm92ZSBib21iZXJcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmZpbGxTdHlsZSgweGVmNDQ0NCwgMC45NSk7XG4gICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5maWxsQ2lyY2xlKGVuZW15LngsIGVuZW15LnkgLSA0MiwgMTEpO1xuICAgICAgICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4ZmVmMDhhLCAxKTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLnN0cm9rZUNpcmNsZShlbmVteS54LCBlbmVteS55IC0gNDIsIDExKTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmZpbGxTdHlsZSgweGZlZjA4YSwgMSk7XG4gICAgICAgICAgdGhpcy50ZWxlZ3JhcGhHcmFwaGljcy5maWxsUmVjdChlbmVteS54IC0gMiwgZW5lbXkueSAtIDQ4LCA0LCA3KTtcbiAgICAgICAgICB0aGlzLnRlbGVncmFwaEdyYXBoaWNzLmZpbGxSZWN0KGVuZW15LnggLSAyLCBlbmVteS55IC0gMzksIDQsIDMpO1xuXG4gICAgICAgICAgaWYgKChtZXRhLnRlbGVncmFwaE1zID8/IDApIDw9IDApIHtcbiAgICAgICAgICAgIG1ldGEuZGl2ZVN0YXRlID0gJ2RpdmluZyc7XG4gICAgICAgICAgICBjb25zdCBkaXZlU3BlZWQgPSA1MjAgKiBNYXRoLm1pbigxLjQ1LCB0aGlzLndhdmVTcGVlZE11bHQpO1xuICAgICAgICAgICAgbWV0YS5kaXZlVnggPSBNYXRoLmNvcyhhbmdsZVJhZCkgKiBkaXZlU3BlZWQ7XG4gICAgICAgICAgICBtZXRhLmRpdmVWeSA9IE1hdGguc2luKGFuZ2xlUmFkKSAqIGRpdmVTcGVlZDtcbiAgICAgICAgICAgIGJvZHkuc2V0VmVsb2NpdHkobWV0YS5kaXZlVngsIG1ldGEuZGl2ZVZ5KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAobWV0YS5kaXZlU3RhdGUgPT09ICdkaXZpbmcnKSB7XG4gICAgICAgICAgLy8gTGVhdmUgZmllcnkgY29udHJhaWwgc3BhcmtzIHdoaWxlIGRpdmluZ1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC42KSB7XG4gICAgICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICAgICAgeDogZW5lbXkueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgICAgICB5OiBlbmVteS55LFxuICAgICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzAsXG4gICAgICAgICAgICAgIHZ5OiAtNjAsXG4gICAgICAgICAgICAgIGxpZmU6IDAuMTYsXG4gICAgICAgICAgICAgIG1heExpZmU6IDAuMTYsXG4gICAgICAgICAgICAgIHJhZGl1czogMi44LFxuICAgICAgICAgICAgICBjb2xvcjogMHhmYjkyM2MsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobWV0YS5raW5kID09PSAnYWNlJykge1xuICAgICAgICBpZiAoZW5lbXkueSA8IGhlaWdodCAqIDAuMjQpIHtcbiAgICAgICAgICBib2R5LnNldFZlbG9jaXR5KDAsIDEyMCAqIHRoaXMud2F2ZVNwZWVkTXVsdCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZGlyID0gbWV0YS5zd2VlcERpciA/PyAxO1xuICAgICAgICAgIGlmIChlbmVteS54IDwgNTYpIG1ldGEuc3dlZXBEaXIgPSAxO1xuICAgICAgICAgIGlmIChlbmVteS54ID4gd2lkdGggLSA1NikgbWV0YS5zd2VlcERpciA9IC0xO1xuICAgICAgICAgIGNvbnN0IHZ4ID0gKG1ldGEuc3dlZXBEaXIgPz8gZGlyKSAqIDEyNSAqIHRoaXMud2F2ZVNwZWVkTXVsdDtcbiAgICAgICAgICBib2R5LnNldFZlbG9jaXR5KHZ4LCAzNCAqIHRoaXMud2F2ZVNwZWVkTXVsdCk7XG4gICAgICAgICAgZW5lbXkuc2V0QW5nbGUoLXZ4ICogMC4wNik7XG4gICAgICAgIH1cbiAgICAgICAgbWV0YS5maXJlVGltZXJNcyAtPSBkdE1zO1xuICAgICAgICBpZiAobWV0YS5maXJlVGltZXJNcyA8PSAwICYmIGVuZW15LnkgPiA1MCAmJiBlbmVteS55IDwgaGVpZ2h0ICogMC43Mikge1xuICAgICAgICAgIG1ldGEuZmlyZVRpbWVyTXMgPSAxMzUwIC8gdGhpcy53YXZlRmlyZU11bHQ7XG4gICAgICAgICAgdGhpcy5maXJlRW5lbXlCdWxsZXQoZW5lbXkueCAtIDE4LCBlbmVteS55ICsgMjQsIHRydWUsIC01NSk7XG4gICAgICAgICAgdGhpcy5maXJlRW5lbXlCdWxsZXQoZW5lbXkueCArIDE4LCBlbmVteS55ICsgMjQsIHRydWUsIDU1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoZW5lbXkueSA+IGhlaWdodCArIDg1IHx8IGVuZW15LnggPCAtOTUgfHwgZW5lbXkueCA+IHdpZHRoICsgOTUpIHtcbiAgICAgICAgZW5lbXkuZGVzdHJveSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlyZUVuZW15QnVsbGV0KHg6IG51bWJlciwgeTogbnVtYmVyLCBhaW1lZDogYm9vbGVhbiwgeFNwcmVhZCA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBidWxsZXQgPSB0aGlzLnBoeXNpY3MuYWRkXG4gICAgICAuc3ByaXRlKHgsIHksICdlbmVteV9idWxsZXQnKVxuICAgICAgLnNldFNjYWxlKDAuMDg1KVxuICAgICAgLnNldERlcHRoKDI3KTtcbiAgICB0aGlzLmVuZW15QnVsbGV0cy5hZGQoYnVsbGV0KTtcbiAgICBjb25zdCBib2R5ID0gYnVsbGV0LmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgYm9keS5zZXRBbGxvd0dyYXZpdHkoZmFsc2UpO1xuICAgIGJvZHkuc2V0Q2lyY2xlKDg0LCA0NCwgNDQpO1xuXG4gICAgY29uc3Qgc3BlZWQgPSAyNjUgKiBNYXRoLm1pbigxLjUsIHRoaXMud2F2ZVNwZWVkTXVsdCk7XG4gICAgaWYgKGFpbWVkICYmIHRoaXMucGxheWVyQWxpdmUpIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIodGhpcy5wbGF5ZXIueSAtIHksIHRoaXMucGxheWVyLnggLSB4KTtcbiAgICAgIGJvZHkuc2V0VmVsb2NpdHkoTWF0aC5jb3MoYW5nKSAqIHNwZWVkICsgeFNwcmVhZCwgTWF0aC5zaW4oYW5nKSAqIHNwZWVkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYm9keS5zZXRWZWxvY2l0eSh4U3ByZWFkLCBzcGVlZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCdWxsZXRzKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIFsuLi50aGlzLnBsYXllckJ1bGxldHMuZ2V0Q2hpbGRyZW4oKV0gYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLlNwcml0ZVtdKSB7XG4gICAgICBpZiAoYi55IDwgLTQwKSBiLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBiIG9mIFsuLi50aGlzLmVuZW15QnVsbGV0cy5nZXRDaGlsZHJlbigpXSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlW10pIHtcbiAgICAgIGlmIChiLnkgPiBoZWlnaHQgKyA0MCB8fCBiLnkgPCAtNDAgfHwgYi54IDwgLTQwIHx8IGIueCA+IHdpZHRoICsgNDApIHtcbiAgICAgICAgYi5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkJ1bGxldEhpdEVuZW15KFxuICAgIGJ1bGxldE9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsXG4gICAgZW5lbXlPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ1bGxldCA9IGJ1bGxldE9iaiBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICAgIGNvbnN0IGVuZW15ID0gZW5lbXlPYmogYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLlNwcml0ZTtcbiAgICBpZiAoIWJ1bGxldC5hY3RpdmUgfHwgIWVuZW15LmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgbWV0YSA9IGVuZW15LmdldERhdGEoJ21ldGEnKSBhcyBFbmVteU1ldGEgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgYnggPSBidWxsZXQueDtcbiAgICBjb25zdCBieSA9IGJ1bGxldC55O1xuICAgIGJ1bGxldC5kZXN0cm95KCk7XG5cbiAgICBpZiAoIW1ldGEpIHJldHVybjtcbiAgICBtZXRhLmhwIC09IDE7XG5cbiAgICAvLyBJbXBhY3Qgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBieCxcbiAgICAgICAgeTogYnksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOTAsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOTAsXG4gICAgICAgIGxpZmU6IDAuMTgsXG4gICAgICAgIG1heExpZmU6IDAuMTgsXG4gICAgICAgIHJhZGl1czogMi42LFxuICAgICAgICBjb2xvcjogMHhmZGUwNDcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAobWV0YS5ocCA+IDApIHtcbiAgICAgIC8vIFBoYXNlciA0IHdoaXRlIGZpbGwgZmxhc2hcbiAgICAgIGVuZW15LnNldFRpbnQoMHhmZmZmZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUsICgpID0+IHtcbiAgICAgICAgaWYgKGVuZW15LmFjdGl2ZSkge1xuICAgICAgICAgIGVuZW15LmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGl0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGV4ID0gZW5lbXkueDtcbiAgICAgIGNvbnN0IGV5ID0gZW5lbXkueTtcbiAgICAgIGNvbnN0IHB0cyA9IG1ldGEucG9pbnRzO1xuICAgICAgY29uc3QgYm9vbVNjYWxlID0gbWV0YS5raW5kID09PSAnc2NvdXQnID8gMC4xNiA6IDAuMTQ7XG4gICAgICBlbmVteS5kZXN0cm95KCk7XG5cbiAgICAgIHRoaXMuYXdhcmRQb2ludHMocHRzLCBleCwgZXkpO1xuICAgICAgdGhpcy5zcGF3bkV4cGxvc2lvbihleCwgZXksIGJvb21TY2FsZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2V4cGxvZGUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUGxheWVySGl0RW5lbXkoXG4gICAgX3BsYXllck9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsXG4gICAgZW5lbXlPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGVuZW15ID0gZW5lbXlPYmogYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLlNwcml0ZTtcbiAgICBpZiAoIWVuZW15LmFjdGl2ZSB8fCAhdGhpcy5wbGF5ZXJBbGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IG1ldGEgPSBlbmVteS5nZXREYXRhKCdtZXRhJykgYXMgRW5lbXlNZXRhIHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IGV4ID0gZW5lbXkueDtcbiAgICBjb25zdCBleSA9IGVuZW15Lnk7XG4gICAgY29uc3QgYm9vbVNjYWxlID0gbWV0YT8ua2luZCA9PT0gJ3Njb3V0JyA/IDAuMTYgOiAwLjEyO1xuICAgIGVuZW15LmRlc3Ryb3koKTtcbiAgICB0aGlzLnNwYXduRXhwbG9zaW9uKGV4LCBleSwgYm9vbVNjYWxlKTtcbiAgICB0aGlzLmRhbWFnZVBsYXllcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBsYXllckhpdEJ1bGxldChcbiAgICBfcGxheWVyT2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCxcbiAgICBidWxsZXRPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ1bGxldCA9IGJ1bGxldE9iaiBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICAgIGlmICghYnVsbGV0LmFjdGl2ZSB8fCAhdGhpcy5wbGF5ZXJBbGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGJ4ID0gYnVsbGV0Lng7XG4gICAgY29uc3QgYnkgPSBidWxsZXQueTtcbiAgICBidWxsZXQuZGVzdHJveSgpO1xuICAgIHRoaXMuc3Bhd25FeHBsb3Npb24oYngsIGJ5LCAwLjA2KTtcbiAgICB0aGlzLmRhbWFnZVBsYXllcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBkYW1hZ2VQbGF5ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW52dWxuTXMgPiAwIHx8ICF0aGlzLnBsYXllckFsaXZlKSByZXR1cm47XG5cbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGxheWVySGl0Jyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAxMik7XG5cbiAgICAvLyBIaXQgZmxhc2ggb24gcGxheWVyXG4gICAgdGhpcy5wbGF5ZXIuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBsYXllci5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXIuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnBsYXllckFsaXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnBsYXllci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucGxheWVyU2hhZG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgcEJvZHkgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgcEJvZHkuZW5hYmxlID0gZmFsc2U7XG5cbiAgICAgIHRoaXMuc3Bhd25FeHBsb3Npb24odGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgMC4xOCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2V4cGxvZGUnKTtcbiAgICAgIHRoaXMucGVuZGluZ0dhbWVPdmVyID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2FtZU92ZXJEZWxheU1zID0gNjgwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmludnVsbk1zID0gMjAwMDtcbiAgICAgIHRoaXMuc3Bhd25FeHBsb3Npb24odGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgMC4wOSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMucGVuZGluZ0dhbWVPdmVyID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMudGVsZWdyYXBoR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBzZXRUb3VjaENvbnRyb2xzKGZhbHNlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5zY29yZWJvYXJkLnNob3codGhpcy5zY29yZSwgdGhpcy53YXZlLCB0aGlzLmxlYWRlcmJvYXJkLCB0aGlzLmxhc3RJbml0aWFscyk7XG4gIH1cblxuICBwcml2YXRlIGF3YXJkUG9pbnRzKHBvaW50czogbnVtYmVyLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICBjb25zdCBwb3B1cCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5IC0gMTAsIGArJHtwb2ludHN9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogcG9pbnRzID49IDI1MCA/ICcjZmRlMDQ3JyA6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MWEzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMjApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBvcHVwLFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcG9wdXAuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkV4cGxvc2lvbih4OiBudW1iZXIsIHk6IG51bWJlciwgc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJvb20gPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh4LCB5LCAnZXhwbG9zaW9uX2FuaW0nLCAwKVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldERlcHRoKDYwKTtcbiAgICBib29tLnBsYXkoJ2Jvb20nKTtcbiAgICBib29tLm9uY2UoUGhhc2VyLkFuaW1hdGlvbnMuRXZlbnRzLkFOSU1BVElPTl9DT01QTEVURSwgKCkgPT4ge1xuICAgICAgYm9vbS5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgICAgcmFkaXVzOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZiYmYyNCA6IDB4Zjk3MzE2LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGFya3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVMYXllci5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldITtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICB0aGlzLnBhcnRpY2xlTGF5ZXIuZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMucGFydGljbGVMYXllci5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyAqICgwLjQgKyAwLjYgKiBhbHBoYSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2NvcmUsXG4gICAgICAgICAgaGlnaFNjb3JlOiBzZWxmLmhpZ2hTY29yZSxcbiAgICAgICAgICBsaXZlczogc2VsZi5saXZlcyxcbiAgICAgICAgICB3YXZlOiBzZWxmLndhdmUsXG4gICAgICAgICAgZW5lbWllc0FsaXZlOiBzZWxmLmVuZW1pZXMgPyBzZWxmLmVuZW1pZXMuY291bnRBY3RpdmUodHJ1ZSkgOiAwLFxuICAgICAgICAgIG11dGVkOiBzZWxmLmF1ZGlvLm11dGVkLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgeDogTWF0aC5yb3VuZChzZWxmLnBsYXllcj8ueCA/PyAwKSxcbiAgICAgICAgICAgIHk6IE1hdGgucm91bmQoc2VsZi5wbGF5ZXI/LnkgPz8gMCksXG4gICAgICAgICAgICBpbnZ1bG5lcmFibGU6IHNlbGYuaW52dWxuTXMgPiAwLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoKHNlY29uZHMgKiAxMDAwKSAvIDE2LjY2NjcpKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbigxNi42NjY3KTtcbiAgICAgICAgICBzZWxmLnBoeXNpY3Mud29ybGQudXBkYXRlKGkgKiAxNi42NjY3LCAxNi42NjY3KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnNpbVBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnNpbVBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0UnVuKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0UnVuKCk7XG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzaG9vdCdcbiAgfCAnaGl0J1xuICB8ICdleHBsb2RlJ1xuICB8ICd0ZWxlZ3JhcGgnXG4gIHwgJ3BsYXllckhpdCdcbiAgfCAnd2F2ZSdcbiAgfCAnZ2FtZW92ZXInXG4gIHwgJ3VpJztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4S2V5LCB7IHNyYzogc3RyaW5nOyB2b2x1bWU6IG51bWJlcjsgY29vbGRvd25NczogbnVtYmVyIH0+ID0ge1xuICBzaG9vdDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3Nob290LndhdicsIHZvbHVtZTogMC4yOCwgY29vbGRvd25NczogNTUgfSxcbiAgaGl0OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfaGl0LndhdicsIHZvbHVtZTogMC4zNiwgY29vbGRvd25NczogNDUgfSxcbiAgZXhwbG9kZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2V4cGxvZGUud2F2Jywgdm9sdW1lOiAwLjUyLCBjb29sZG93bk1zOiA3MCB9LFxuICB0ZWxlZ3JhcGg6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF90ZWxlZ3JhcGgud2F2Jywgdm9sdW1lOiAwLjQyLCBjb29sZG93bk1zOiAzMjAgfSxcbiAgcGxheWVySGl0OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfcGxheWVyX2hpdC53YXYnLCB2b2x1bWU6IDAuNjIsIGNvb2xkb3duTXM6IDIwMCB9LFxuICB3YXZlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLCB2b2x1bWU6IDAuNDUsIGNvb2xkb3duTXM6IDQwMCB9LFxuICBnYW1lb3ZlcjogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicsIHZvbHVtZTogMC41NSwgY29vbGRvd25NczogNTAwIH0sXG4gIHVpOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2Jywgdm9sdW1lOiAwLjM1LCBjb29sZG93bk1zOiA0MCB9LFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4ID0gbmV3IE1hcDxTZnhLZXksIEhvd2w+KCk7XG4gIHByaXZhdGUgbGFzdFBsYXllZCA9IG5ldyBNYXA8U2Z4S2V5LCBudW1iZXI+KCk7XG4gIHByaXZhdGUgX211dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21QbGF5aW5nID0gZmFsc2U7XG5cbiAgaW5pdChpbml0aWFsTXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLl9tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLl9tdXRlZCk7XG5cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fc2t5Ym91bmQud2F2J10sXG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2tleSwgY2ZnXSBvZiBPYmplY3QuZW50cmllcyhTRlhfUEFUSFMpIGFzIFtTZnhLZXksICh0eXBlb2YgU0ZYX1BBVEhTKVtTZnhLZXldXVtdKSB7XG4gICAgICBpZiAoIXRoaXMuc2Z4LmhhcyhrZXkpKSB7XG4gICAgICAgIHRoaXMuc2Z4LnNldChcbiAgICAgICAgICBrZXksXG4gICAgICAgICAgbmV3IEhvd2woe1xuICAgICAgICAgICAgc3JjOiBbY2ZnLnNyY10sXG4gICAgICAgICAgICB2b2x1bWU6IGNmZy52b2x1bWUsXG4gICAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICAgIH0pXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBjb250ZXh0IHJlc3VtZSBlcnJvcnNcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9XG4gIH1cblxuICBnZXQgbXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuX211dGVkO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLl9tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMuX211dGVkKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5fbXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLl9tdXRlZDtcbiAgfVxuXG4gIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ20pIHJldHVybjtcbiAgICBpZiAoIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgICB0aGlzLmJnbVBsYXlpbmcgPSB0cnVlO1xuICB9XG5cbiAgc3RvcEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtKSByZXR1cm47XG4gICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgIHRoaXMuYmdtUGxheWluZyA9IGZhbHNlO1xuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSk6IHZvaWQge1xuICAgIGlmICh0aGlzLl9tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGhvd2wgPSB0aGlzLnNmeC5nZXQoa2V5KTtcbiAgICBpZiAoIWhvd2wpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5sYXN0UGxheWVkLmdldChrZXkpID8/IDA7XG4gICAgY29uc3QgY29vbGRvd24gPSBTRlhfUEFUSFNba2V5XS5jb29sZG93bk1zO1xuICAgIGlmIChub3cgLSBwcmV2IDwgY29vbGRvd24pIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93KTtcbiAgICBob3dsLnBsYXkoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgSGlnaFNjb3JlRW50cnkgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgTEVBREVSQk9BUkRfS0VZID0gJ3NreWJvdW5kX2FjZV9sZWFkZXJib2FyZF92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdza3lib3VuZF9hY2VfaGlnaF9zY29yZV92MSc7XG5jb25zdCBNVVRFX0tFWSA9ICdza3lib3VuZF9hY2VfbXV0ZWRfdjEnO1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9MRUFERVJCT0FSRDogSGlnaFNjb3JlRW50cnlbXSA9IFtcbiAgeyBpbml0aWFsczogJ0FDRScsIHNjb3JlOiAzNTAwLCB3YXZlOiA1IH0sXG4gIHsgaW5pdGlhbHM6ICdTS1knLCBzY29yZTogMjQwMCwgd2F2ZTogNCB9LFxuICB7IGluaXRpYWxzOiAnSkVUJywgc2NvcmU6IDE2MDAsIHdhdmU6IDMgfSxcbiAgeyBpbml0aWFsczogJ0ZMWScsIHNjb3JlOiAxMDAwLCB3YXZlOiAyIH0sXG4gIHsgaW5pdGlhbHM6ICdUT1AnLCBzY29yZTogNjAwLCB3YXZlOiAxIH0sXG5dO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjazxUPihrZXk6IHN0cmluZywgZmFsbGJhY2s6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbnNpZGUgc2FuZGJveGVkIGlmcmFtZXNcbiAgfVxuICByZXR1cm4gbWVtb3J5RmFsbGJhY2suaGFzKGtleSkgPyAobWVtb3J5RmFsbGJhY2suZ2V0KGtleSkgYXMgVCkgOiBmYWxsYmFjaztcbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IHZvaWQge1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIFNlY3VyaXR5RXJyb3IgaW5zaWRlIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHN0b3JhZ2VHZXQ8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzZGsgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHNkaykge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzZGsuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICAgbmV3IFByb21pc2U8VD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShkZWZhdWx0VmFsdWUpLCA4MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHZhbCA/PyBkZWZhdWx0VmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsRmFsbGJhY2soa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc3RvcmFnZVNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2RrID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzZGspIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc2RrLnNldChrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjayhrZXksIHZhbHVlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZUxlYWRlcmJvYXJkKHJhdzogdW5rbm93bik6IEhpZ2hTY29yZUVudHJ5W10ge1xuICBpZiAoIUFycmF5LmlzQXJyYXkocmF3KSkge1xuICAgIHJldHVybiBERUZBVUxUX0xFQURFUkJPQVJELm1hcCgoZW50cnkpID0+ICh7IC4uLmVudHJ5IH0pKTtcbiAgfVxuICBjb25zdCBjbGVhbjogSGlnaFNjb3JlRW50cnlbXSA9IFtdO1xuICBmb3IgKGNvbnN0IGl0ZW0gb2YgcmF3KSB7XG4gICAgaWYgKCFpdGVtIHx8IHR5cGVvZiBpdGVtICE9PSAnb2JqZWN0JykgY29udGludWU7XG4gICAgY29uc3QgcmVjID0gaXRlbSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgICBjb25zdCByYXdJbml0ID0gdHlwZW9mIHJlYy5pbml0aWFscyA9PT0gJ3N0cmluZycgPyByZWMuaW5pdGlhbHMgOiAnQUNFJztcbiAgICBjb25zdCBpbml0aWFscyA9IHJhd0luaXQudG9VcHBlckNhc2UoKS5yZXBsYWNlKC9bXkEtWjAtOV0vZywgJycpLnBhZEVuZCgzLCAnQScpLnNsaWNlKDAsIDMpO1xuICAgIGNvbnN0IHNjb3JlID0gdHlwZW9mIHJlYy5zY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJlYy5zY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJlYy5zY29yZSkpIDogMDtcbiAgICBjb25zdCB3YXZlID0gdHlwZW9mIHJlYy53YXZlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmVjLndhdmUpID8gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihyZWMud2F2ZSkpIDogMTtcbiAgICBjbGVhbi5wdXNoKHsgaW5pdGlhbHMsIHNjb3JlLCB3YXZlIH0pO1xuICB9XG4gIGlmIChjbGVhbi5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4gREVGQVVMVF9MRUFERVJCT0FSRC5tYXAoKGVudHJ5KSA9PiAoeyAuLi5lbnRyeSB9KSk7XG4gIH1cbiAgY2xlYW4uc29ydCgoYSwgYikgPT4gYi5zY29yZSAtIGEuc2NvcmUgfHwgYi53YXZlIC0gYS53YXZlKTtcbiAgcmV0dXJuIGNsZWFuLnNsaWNlKDAsIDUpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExlYWRlcmJvYXJkKCk6IFByb21pc2U8eyBlbnRyaWVzOiBIaWdoU2NvcmVFbnRyeVtdOyBoaWdoU2NvcmU6IG51bWJlciB9PiB7XG4gIGNvbnN0IFtyYXdCb2FyZCwgcmF3SGlnaF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgc3RvcmFnZUdldDx1bmtub3duPihMRUFERVJCT0FSRF9LRVksIG51bGwpLFxuICAgIHN0b3JhZ2VHZXQ8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksXG4gIF0pO1xuICBjb25zdCBlbnRyaWVzID0gbm9ybWFsaXplTGVhZGVyYm9hcmQocmF3Qm9hcmQpO1xuICBjb25zdCBib2FyZFRvcCA9IGVudHJpZXNbMF0/LnNjb3JlID8/IDA7XG4gIGNvbnN0IGhpZ2hTY29yZSA9IE1hdGgubWF4KGJvYXJkVG9wLCBOdW1iZXIuaXNGaW5pdGUocmF3SGlnaCkgPyByYXdIaWdoIDogMCk7XG4gIHJldHVybiB7IGVudHJpZXMsIGhpZ2hTY29yZSB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUxlYWRlcmJvYXJkKGVudHJpZXM6IEhpZ2hTY29yZUVudHJ5W10pOiBQcm9taXNlPEhpZ2hTY29yZUVudHJ5W10+IHtcbiAgY29uc3Qgc29ydGVkID0gbm9ybWFsaXplTGVhZGVyYm9hcmQoZW50cmllcyk7XG4gIGNvbnN0IHRvcFNjb3JlID0gc29ydGVkWzBdPy5zY29yZSA/PyAwO1xuICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgc3RvcmFnZVNldChMRUFERVJCT0FSRF9LRVksIHNvcnRlZCksXG4gICAgc3RvcmFnZVNldChISUdIX1NDT1JFX0tFWSwgdG9wU2NvcmUpLFxuICBdKTtcbiAgcmV0dXJuIHNvcnRlZDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRNdXRlZFByZWZlcmVuY2UoKTogUHJvbWlzZTxib29sZWFuPiB7XG4gIGNvbnN0IG11dGVkID0gYXdhaXQgc3RvcmFnZUdldDxib29sZWFuPihNVVRFX0tFWSwgZmFsc2UpO1xuICByZXR1cm4gQm9vbGVhbihtdXRlZCk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlTXV0ZWRQcmVmZXJlbmNlKG11dGVkOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHN0b3JhZ2VTZXQoTVVURV9LRVksIG11dGVkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICBpZiAoZW5hYmxlZCkge1xuICAgIHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyh7XG4gICAgICBkcGFkOiB0cnVlLFxuICAgICAgYTogeyBsYWJlbDogJ0ZJUkUnLCBrZXk6ICdTcGFjZScgfSxcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMobnVsbCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEhpZ2hTY29yZUVudHJ5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NvcmVib2FyZENhbGxiYWNrcyB7XG4gIG9uU2F2ZTogKGluaXRpYWxzOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUGxheUFnYWluOiAoKSA9PiB2b2lkO1xuICBvblRpY2tTZng6ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IENIQVJTID0gJ0FCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaMDEyMzQ1Njc4OSc7XG5cbmV4cG9ydCBjbGFzcyBBcmNhZGVTY29yZWJvYXJkIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIHJvb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTY29yZWJvYXJkQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgbGV0dGVycyA9IFsnQScsICdBJywgJ0EnXTtcbiAgcHJpdmF0ZSBhY3RpdmVTbG90ID0gMDtcbiAgcHJpdmF0ZSBzYXZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVudHJpZXM6IEhpZ2hTY29yZUVudHJ5W10gPSBbXTtcbiAgcHJpdmF0ZSBmaW5hbFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBmaW5hbFdhdmUgPSAxO1xuICBwcml2YXRlIGhpZ2hsaWdodElkeCA9IC0xO1xuXG4gIHByaXZhdGUgcGFuZWxXID0gNDYwO1xuICBwcml2YXRlIHBhbmVsSCA9IDQ5MDtcbiAgcHJpdmF0ZSBsZXR0ZXJUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNsb3RGcmFtZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGVbXSA9IFtdO1xuICBwcml2YXRlIGN1cnNvclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzYXZlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwbGF5QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcm93c0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVudHJ5R3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGtleUxpc3RlbmVyPzogKGV2ZW50OiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGNhbGxiYWNrczogU2NvcmVib2FyZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnJvb3QgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwMCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgZ2V0IGlzVmlzaWJsZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5yb290LnZpc2libGU7XG4gIH1cblxuICBzaG93KFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgd2F2ZTogbnVtYmVyLFxuICAgIGVudHJpZXM6IEhpZ2hTY29yZUVudHJ5W10sXG4gICAgbGFzdEluaXRpYWxzOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5maW5hbFNjb3JlID0gc2NvcmU7XG4gICAgdGhpcy5maW5hbFdhdmUgPSB3YXZlO1xuICAgIHRoaXMuZW50cmllcyA9IGVudHJpZXMubWFwKChlKSA9PiAoeyAuLi5lIH0pKTtcbiAgICB0aGlzLnNhdmVkID0gZmFsc2U7XG4gICAgdGhpcy5oaWdobGlnaHRJZHggPSAtMTtcbiAgICB0aGlzLmFjdGl2ZVNsb3QgPSAwO1xuXG4gICAgY29uc3QgY2xlYW5Jbml0ID0gKGxhc3RJbml0aWFscyB8fCAnQUNFJykudG9VcHBlckNhc2UoKS5yZXBsYWNlKC9bXkEtWjAtOV0vZywgJycpLnBhZEVuZCgzLCAnQScpO1xuICAgIHRoaXMubGV0dGVycyA9IFtjbGVhbkluaXRbMF0gPz8gJ0EnLCBjbGVhbkluaXRbMV0gPz8gJ0EnLCBjbGVhbkluaXRbMl0gPz8gJ0EnXTtcblxuICAgIHRoaXMucmVidWlsZCgpO1xuICAgIHRoaXMucm9vdC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYmluZEtleXMoKTtcbiAgfVxuXG4gIGhpZGUoKTogdm9pZCB7XG4gICAgdGhpcy51bmJpbmRLZXlzKCk7XG4gICAgdGhpcy5yb290LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG4gIH1cblxuICByZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucm9vdC52aXNpYmxlKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYmFja2Ryb3ApIHtcbiAgICAgIHRoaXMuYmFja2Ryb3Auc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KS5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpO1xuICAgIH1cbiAgICB0aGlzLnJvb3Quc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgLy8gUmUtY2VudGVyIHBhbmVsIGNsZWFubHkgb24gdmlld3BvcnQgY2hhbmdlXG4gICAgdGhpcy5yZWJ1aWxkKCk7XG4gIH1cblxuICBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMudW5iaW5kS2V5cygpO1xuICAgIHRoaXMucm9vdC5kZXN0cm95KHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5sZXR0ZXJUZXh0cyA9IFtdO1xuICAgIHRoaXMuc2xvdEZyYW1lcyA9IFtdO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjZW5lLnNjYWxlO1xuICAgIGNvbnN0IHNob3J0SCA9IGhlaWdodCA8IDQ4MDtcbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA1MjAgfHwgc2hvcnRIO1xuICAgIHRoaXMucGFuZWxXID0gTWF0aC5taW4od2lkdGggLSAyOCwgc2hvcnRIID8gNDQwIDogY29tcGFjdCA/IDM3MCA6IDQ3MCk7XG4gICAgdGhpcy5wYW5lbEggPSBNYXRoLm1pbihoZWlnaHQgLSAyMCwgc2hvcnRIID8gMzYwIDogY29tcGFjdCA/IDQ1MCA6IDUxMCk7XG5cbiAgICB0aGlzLmJhY2tkcm9wID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweDAzMGMxYSwgMC43MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMucm9vdC5hZGQodGhpcy5iYWNrZHJvcCk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcih3aWR0aCAvIDIsIGhlaWdodCAvIDIpO1xuICAgIHRoaXMucm9vdC5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB0aGlzLnBhbmVsVywgdGhpcy5wYW5lbEgsIDB4MDgxYTM2LCAwLjk2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhiZGY4LCAxKTtcbiAgICBjb25zdCBpbm5lckJvcmRlciA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMucGFuZWxXIC0gMTIsIHRoaXMucGFuZWxIIC0gMTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ZmJiZjI0LCAwLjU1KTtcbiAgICBwYW5lbC5hZGQoW2JnLCBpbm5lckJvcmRlcl0pO1xuXG4gICAgY29uc3QgdG9wWSA9IC10aGlzLnBhbmVsSCAvIDI7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCB0b3BZICsgKHNob3J0SCA/IDIwIDogMjgpLCAnR0FNRSBPVkVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogc2hvcnRIID8gJzE2cHgnIDogY29tcGFjdCA/ICcyMHB4JyA6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgc3Ryb2tlOiAnIzFlMDYxMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzY29yZVN1bW1hcnkgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIHRvcFkgKyAoc2hvcnRIID8gNDIgOiA2MiksXG4gICAgICAgIGBTQ09SRSAke1N0cmluZyh0aGlzLmZpbmFsU2NvcmUpLnBhZFN0YXJ0KDYsICcwJyl9ICAgXHUwMEI3ICAgV0FWRSAke3RoaXMuZmluYWxXYXZlfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogc2hvcnRIID8gJzEycHgnIDogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBwYW5lbC5hZGQoW3RpdGxlLCBzY29yZVN1bW1hcnldKTtcblxuICAgIC8vIDMtbGV0dGVyIGluaXRpYWxzIGlucHV0IGFyZWFcbiAgICB0aGlzLmVudHJ5R3JvdXAgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoMCwgdG9wWSArIChzaG9ydEggPyA5MCA6IDEyOCkpO1xuICAgIHBhbmVsLmFkZCh0aGlzLmVudHJ5R3JvdXApO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVkKSB7XG4gICAgICBjb25zdCBwcm9tcHRMYmwgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCBzaG9ydEggPyAtMjYgOiAtMzQsICdFTlRFUiBJTklUSUFMUycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogc2hvcnRIID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuZW50cnlHcm91cC5hZGQocHJvbXB0TGJsKTtcblxuICAgICAgY29uc3Qgc2xvdFNwYWNpbmcgPSBjb21wYWN0ID8gNTQgOiA2NDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gKGkgLSAxKSAqIHNsb3RTcGFjaW5nO1xuXG4gICAgICAgIGNvbnN0IHVwQnRuID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgICAudGV4dChzeCwgc2hvcnRIID8gLTEwIDogLTEyLCAnXHUyNUIyJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogc2hvcnRIID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIHVwQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSBpO1xuICAgICAgICAgIHRoaXMuc3RlcExldHRlcihpLCAxKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgZnJhbWUgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAgIC5yZWN0YW5nbGUoc3gsIHNob3J0SCA/IDEyIDogMTYsIHNob3J0SCA/IDM4IDogNDQsIHNob3J0SCA/IDM0IDogNDIsIDB4MGYyOTRkLCAxKVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBpID09PSB0aGlzLmFjdGl2ZVNsb3QgPyAweGZiYmYyNCA6IDB4MzhiZGY4LCAxKVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGZyYW1lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSBpO1xuICAgICAgICAgIHRoaXMucmVmcmVzaExldHRlcnMoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRpY2tTZngoKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgY2hUZXh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgICAudGV4dChzeCwgc2hvcnRIID8gMTIgOiAxNiwgdGhpcy5sZXR0ZXJzW2ldLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IHNob3J0SCA/ICcxNnB4JyA6ICcyMHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgY29uc3QgZG5CdG4gPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAgIC50ZXh0KHN4LCBzaG9ydEggPyAzNCA6IDQ1LCAnXHUyNUJDJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogc2hvcnRIID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGRuQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSBpO1xuICAgICAgICAgIHRoaXMuc3RlcExldHRlcihpLCAtMSk7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMuc2xvdEZyYW1lcy5wdXNoKGZyYW1lKTtcbiAgICAgICAgdGhpcy5sZXR0ZXJUZXh0cy5wdXNoKGNoVGV4dCk7XG4gICAgICAgIHRoaXMuZW50cnlHcm91cC5hZGQoW3VwQnRuLCBmcmFtZSwgY2hUZXh0LCBkbkJ0bl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXNob3J0SCkge1xuICAgICAgICB0aGlzLmN1cnNvclRleHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDY1LCAnVFlQRSBPUiBVU0UgQVJST1dTIFx1MDBCNyBTQVZFIFNDT1JFJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgdGhpcy5lbnRyeUdyb3VwLmFkZCh0aGlzLmN1cnNvclRleHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXR1c1RleHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAxMCwgYFJFQ09SRCBTQVZFRDogJHt0aGlzLmxldHRlcnMuam9pbignJyl9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5lbnRyeUdyb3VwLmFkZCh0aGlzLnN0YXR1c1RleHQpO1xuICAgIH1cblxuICAgIC8vIExlYWRlcmJvYXJkIHNlY3Rpb25cbiAgICBjb25zdCBib2FyZFkgPSB0b3BZICsgKHNob3J0SCA/IDE2MCA6IDIzNik7XG4gICAgY29uc3QgYm9hcmRIZWFkZXIgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgYm9hcmRZIC0gMTQsICdUT1AgQUNFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ByZXNzU3RhcnQyUCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IHNob3J0SCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcGFuZWwuYWRkKGJvYXJkSGVhZGVyKTtcblxuICAgIGNvbnN0IGRpdmlkZXIgPSB0aGlzLnNjZW5lLmFkZC5yZWN0YW5nbGUoMCwgYm9hcmRZIC0gMiwgdGhpcy5wYW5lbFcgLSA0OCwgMiwgMHgxZTNhNWYsIDEpO1xuICAgIHBhbmVsLmFkZChkaXZpZGVyKTtcblxuICAgIHRoaXMucm93c0NvbnRhaW5lciA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCBib2FyZFkgKyAxMik7XG4gICAgcGFuZWwuYWRkKHRoaXMucm93c0NvbnRhaW5lcik7XG4gICAgdGhpcy5yZW5kZXJSb3dzKGNvbXBhY3QsIHNob3J0SCk7XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9ucyBhdCBib3R0b21cbiAgICBjb25zdCBidG5ZID0gdGhpcy5wYW5lbEggLyAyIC0gKHNob3J0SCA/IDI4IDogNDIpO1xuICAgIGNvbnN0IGJ0bkggPSBzaG9ydEggPyAzNCA6IDQyO1xuICAgIGlmICghdGhpcy5zYXZlZCkge1xuICAgICAgdGhpcy5zYXZlQnRuID0gdGhpcy5jcmVhdGVBcmNhZGVCdXR0b24oXG4gICAgICAgIC05MCxcbiAgICAgICAgYnRuWSxcbiAgICAgICAgMTY0LFxuICAgICAgICBidG5ILFxuICAgICAgICAnU0FWRSBTQ09SRScsXG4gICAgICAgIDB4MTZhMzRhLFxuICAgICAgICAweDRhZGU4MCxcbiAgICAgICAgKCkgPT4gdGhpcy5jb21taXRTYXZlKClcbiAgICAgICk7XG4gICAgICB0aGlzLnBsYXlCdG4gPSB0aGlzLmNyZWF0ZUFyY2FkZUJ1dHRvbihcbiAgICAgICAgOTAsXG4gICAgICAgIGJ0blksXG4gICAgICAgIDE2NCxcbiAgICAgICAgYnRuSCxcbiAgICAgICAgJ1BMQVkgQUdBSU4nLFxuICAgICAgICAweDAyODRjNyxcbiAgICAgICAgMHgzOGJkZjgsXG4gICAgICAgICgpID0+IHtcbiAgICAgICAgICB0aGlzLmNvbW1pdFNhdmUoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlBZ2FpbigpO1xuICAgICAgICB9XG4gICAgICApO1xuICAgICAgcGFuZWwuYWRkKFt0aGlzLnNhdmVCdG4sIHRoaXMucGxheUJ0bl0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlCdG4gPSB0aGlzLmNyZWF0ZUFyY2FkZUJ1dHRvbihcbiAgICAgICAgMCxcbiAgICAgICAgYnRuWSxcbiAgICAgICAgMjEwLFxuICAgICAgICBidG5ILFxuICAgICAgICAnUExBWSBBR0FJTicsXG4gICAgICAgIDB4MDI4NGM3LFxuICAgICAgICAweDM4YmRmOCxcbiAgICAgICAgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25QbGF5QWdhaW4oKVxuICAgICAgKTtcbiAgICAgIHBhbmVsLmFkZCh0aGlzLnBsYXlCdG4pO1xuICAgIH1cblxuICAgIHRoaXMucm9vdC5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJvd3MoY29tcGFjdDogYm9vbGVhbiwgc2hvcnRIID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnJvd3NDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHJvd1N0ZXAgPSBzaG9ydEggPyAyMCA6IGNvbXBhY3QgPyAyNiA6IDMwO1xuICAgIGNvbnN0IGNvbFcgPSB0aGlzLnBhbmVsVyAtIDYwO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5lbnRyaWVzW2ldO1xuICAgICAgY29uc3QgcnkgPSBpICogcm93U3RlcDtcbiAgICAgIGNvbnN0IGlzTmV3ID0gaSA9PT0gdGhpcy5oaWdobGlnaHRJZHg7XG5cbiAgICAgIGlmIChpc05ldykge1xuICAgICAgICBjb25zdCBobCA9IHRoaXMuc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCByeSwgY29sVyArIDE0LCByb3dTdGVwIC0gNCwgMHhmYmJmMjQsIDAuMTYpO1xuICAgICAgICB0aGlzLnJvd3NDb250YWluZXIuYWRkKGhsKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcmFua0NvbG9yID0gaXNOZXcgPyAnI2ZkZTA0NycgOiBpID09PSAwID8gJyNmYWNjMTUnIDogJyNlMmU4ZjAnO1xuICAgICAgY29uc3QgcmFua1R4dCA9IGVudHJ5ID8gYCR7aSArIDF9LmAgOiBgJHtpICsgMX0uYDtcbiAgICAgIGNvbnN0IGluaXRUeHQgPSBlbnRyeSA/IGVudHJ5LmluaXRpYWxzIDogJy0tLSc7XG4gICAgICBjb25zdCB3YXZlVHh0ID0gZW50cnkgPyBgVyR7ZW50cnkud2F2ZX1gIDogJy0tJztcbiAgICAgIGNvbnN0IHNjb3JlVHh0ID0gZW50cnkgPyBTdHJpbmcoZW50cnkuc2NvcmUpLnBhZFN0YXJ0KDYsICcwJykgOiAnMDAwMDAwJztcblxuICAgICAgY29uc3QgbGVmdFRleHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dCgtY29sVyAvIDIsIHJ5LCBgJHtyYW5rVHh0fSAgJHtpbml0VHh0fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiByYW5rQ29sb3IsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgbWlkVGV4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KDIyLCByeSwgd2F2ZVR4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBpc05ldyA/ICcjZmRlMDQ3JyA6ICcjN2RkM2ZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHJpZ2h0VGV4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KGNvbFcgLyAyLCByeSwgc2NvcmVUeHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiByYW5rQ29sb3IsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgICAgdGhpcy5yb3dzQ29udGFpbmVyLmFkZChbbGVmdFRleHQsIG1pZFRleHQsIHJpZ2h0VGV4dF0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQXJjYWRlQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5zY2VuZS5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCBmaWxsQ29sb3IsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgYm9yZGVyQ29sb3IsIDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgcmVjdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICByZWN0LnNldEZpbGxTdHlsZShib3JkZXJDb2xvciwgMSk7XG4gICAgICBjLnNldFNjYWxlKDEuMDMpO1xuICAgIH0pO1xuICAgIHJlY3Qub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICByZWN0LnNldEZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgYy5zZXRTY2FsZSgxKTtcbiAgICB9KTtcbiAgICByZWN0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVGlja1NmeCgpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgYy5hZGQoW3JlY3QsIHR4dF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwTGV0dGVyKHNsb3Q6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmVkKSByZXR1cm47XG4gICAgY29uc3QgY3VyID0gdGhpcy5sZXR0ZXJzW3Nsb3RdID8/ICdBJztcbiAgICBjb25zdCBpZHggPSBDSEFSUy5pbmRleE9mKGN1cik7XG4gICAgY29uc3QgbmV4dElkeCA9IChpZHggKyBkZWx0YSArIENIQVJTLmxlbmd0aCkgJSBDSEFSUy5sZW5ndGg7XG4gICAgdGhpcy5sZXR0ZXJzW3Nsb3RdID0gQ0hBUlNbbmV4dElkeF0gPz8gJ0EnO1xuICAgIHRoaXMucmVmcmVzaExldHRlcnMoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRpY2tTZngoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaExldHRlcnMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMubGV0dGVyVGV4dHNbaV0/LnNldFRleHQodGhpcy5sZXR0ZXJzW2ldID8/ICdBJyk7XG4gICAgICB0aGlzLnNsb3RGcmFtZXNbaV0/LnNldFN0cm9rZVN0eWxlKDIsIGkgPT09IHRoaXMuYWN0aXZlU2xvdCA/IDB4ZmJiZjI0IDogMHgzOGJkZjgsIDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tbWl0U2F2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlZCkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZWQgPSB0cnVlO1xuICAgIGNvbnN0IGluaXRpYWxzID0gdGhpcy5sZXR0ZXJzLmpvaW4oJycpO1xuICAgIGNvbnN0IG5ld0VudHJ5OiBIaWdoU2NvcmVFbnRyeSA9IHtcbiAgICAgIGluaXRpYWxzLFxuICAgICAgc2NvcmU6IHRoaXMuZmluYWxTY29yZSxcbiAgICAgIHdhdmU6IHRoaXMuZmluYWxXYXZlLFxuICAgIH07XG4gICAgY29uc3QgY29tYmluZWQgPSBbLi4udGhpcy5lbnRyaWVzLCBuZXdFbnRyeV0uc29ydChcbiAgICAgIChhLCBiKSA9PiBiLnNjb3JlIC0gYS5zY29yZSB8fCBiLndhdmUgLSBhLndhdmVcbiAgICApO1xuICAgIHRoaXMuZW50cmllcyA9IGNvbWJpbmVkLnNsaWNlKDAsIDUpO1xuICAgIHRoaXMuaGlnaGxpZ2h0SWR4ID0gdGhpcy5lbnRyaWVzLmluZGV4T2YobmV3RW50cnkpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZShpbml0aWFscyk7XG4gICAgdGhpcy5yZWJ1aWxkKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlzKCk6IHZvaWQge1xuICAgIHRoaXMudW5iaW5kS2V5cygpO1xuICAgIHRoaXMua2V5TGlzdGVuZXIgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5yb290LnZpc2libGUpIHJldHVybjtcbiAgICAgIGNvbnN0IGtleSA9IGV2LmtleTtcblxuICAgICAgaWYgKHRoaXMuc2F2ZWQpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ0VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5QWdhaW4oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChrZXkgPT09ICdBcnJvd1VwJyB8fCBrZXkgPT09ICd3JyB8fCBrZXkgPT09ICdXJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0ZXBMZXR0ZXIodGhpcy5hY3RpdmVTbG90LCAxKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnQXJyb3dEb3duJyB8fCBrZXkgPT09ICdzJyB8fCBrZXkgPT09ICdTJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0ZXBMZXR0ZXIodGhpcy5hY3RpdmVTbG90LCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gKHRoaXMuYWN0aXZlU2xvdCArIDIpICUgMztcbiAgICAgICAgdGhpcy5yZWZyZXNoTGV0dGVycygpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRpY2tTZngoKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gKHRoaXMuYWN0aXZlU2xvdCArIDEpICUgMztcbiAgICAgICAgdGhpcy5yZWZyZXNoTGV0dGVycygpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRpY2tTZngoKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnQmFja3NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSBNYXRoLm1heCgwLCB0aGlzLmFjdGl2ZVNsb3QgLSAxKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoTGV0dGVycygpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRpY2tTZngoKTtcbiAgICAgIH0gZWxzZSBpZiAoL15bYS16QS1aMC05XSQvLnRlc3Qoa2V5KSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmxldHRlcnNbdGhpcy5hY3RpdmVTbG90XSA9IGtleS50b1VwcGVyQ2FzZSgpO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVTbG90IDwgMikge1xuICAgICAgICAgIHRoaXMuYWN0aXZlU2xvdCArPSAxO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVmcmVzaExldHRlcnMoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25UaWNrU2Z4KCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNvbW1pdFNhdmUoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlMaXN0ZW5lcik7XG4gIH1cblxuICBwcml2YXRlIHVuYmluZEtleXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMua2V5TGlzdGVuZXIpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlMaXN0ZW5lcik7XG4gICAgICB0aGlzLmtleUxpc3RlbmVyID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRW5lbXlLaW5kIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2F2ZVNwYXduRXZlbnQge1xuICBkZWxheU1zOiBudW1iZXI7XG4gIGtpbmQ6IEVuZW15S2luZDtcbiAgeFJhdGlvOiBudW1iZXI7IC8vIDAuMSAuLiAwLjkgYWNyb3NzIHBsYXlmaWVsZCB3aWR0aFxuICBmb3JtYXRpb25PZmZzZXQ/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2F2ZVBsYW4ge1xuICB3YXZlOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGV2ZW50czogV2F2ZVNwYXduRXZlbnRbXTtcbiAgc3BlZWRNdWx0OiBudW1iZXI7XG4gIGZpcmVSYXRlTXVsdDogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRXYXZlUGxhbih3YXZlOiBudW1iZXIpOiBXYXZlUGxhbiB7XG4gIGNvbnN0IGV2ZW50czogV2F2ZVNwYXduRXZlbnRbXSA9IFtdO1xuICBjb25zdCBzcGVlZE11bHQgPSBNYXRoLm1pbigxLjg1LCAxICsgKHdhdmUgLSAxKSAqIDAuMDg1KTtcbiAgY29uc3QgZmlyZVJhdGVNdWx0ID0gTWF0aC5taW4oMi4wLCAxICsgKHdhdmUgLSAxKSAqIDAuMTIpO1xuXG4gIGxldCB0ID0gNDUwO1xuXG4gIGlmICh3YXZlID09PSAxKSB7XG4gICAgLy8gT3BlbmluZyBWLWZvcm1hdGlvbiBvZiAzIHNjb3V0c1xuICAgIGV2ZW50cy5wdXNoKFxuICAgICAgeyBkZWxheU1zOiB0LCBraW5kOiAnc2NvdXQnLCB4UmF0aW86IDAuNSB9LFxuICAgICAgeyBkZWxheU1zOiB0ICsgMjIwLCBraW5kOiAnc2NvdXQnLCB4UmF0aW86IDAuMzIgfSxcbiAgICAgIHsgZGVsYXlNczogdCArIDIyMCwga2luZDogJ3Njb3V0JywgeFJhdGlvOiAwLjY4IH1cbiAgICApO1xuICAgIHQgKz0gMTY1MDtcbiAgICAvLyBTZWNvbmQgc2NvdXQgc3dlZXBcbiAgICBldmVudHMucHVzaChcbiAgICAgIHsgZGVsYXlNczogdCwga2luZDogJ3Njb3V0JywgeFJhdGlvOiAwLjI0IH0sXG4gICAgICB7IGRlbGF5TXM6IHQgKyAzNDAsIGtpbmQ6ICdzY291dCcsIHhSYXRpbzogMC41IH0sXG4gICAgICB7IGRlbGF5TXM6IHQgKyA2ODAsIGtpbmQ6ICdzY291dCcsIHhSYXRpbzogMC43NiB9XG4gICAgKTtcbiAgICB0ICs9IDE2NTA7XG4gICAgLy8gU2lnbmF0dXJlIERpdmUgQm9tYmVyIGZpbmFsZSBmb3IgV2F2ZSAxXG4gICAgZXZlbnRzLnB1c2goeyBkZWxheU1zOiB0LCBraW5kOiAnYm9tYmVyJywgeFJhdGlvOiAwLjUgfSk7XG4gICAgdCArPSA5NTA7XG4gICAgZXZlbnRzLnB1c2goXG4gICAgICB7IGRlbGF5TXM6IHQsIGtpbmQ6ICdzY291dCcsIHhSYXRpbzogMC4zIH0sXG4gICAgICB7IGRlbGF5TXM6IHQsIGtpbmQ6ICdzY291dCcsIHhSYXRpbzogMC43IH1cbiAgICApO1xuICAgIHJldHVybiB7IHdhdmUsIHRpdGxlOiAnRklSU1QgU09SVElFJywgZXZlbnRzLCBzcGVlZE11bHQsIGZpcmVSYXRlTXVsdCB9O1xuICB9XG5cbiAgY29uc3Qgc2NvdXRDb3VudCA9IDYgKyBNYXRoLm1pbigxMCwgd2F2ZSAqIDIpO1xuICBjb25zdCBib21iZXJDb3VudCA9IDEgKyBNYXRoLm1pbig2LCBNYXRoLmZsb29yKHdhdmUgKiAxLjEpKTtcbiAgY29uc3QgYWNlQ291bnQgPSB3YXZlID49IDMgPyBNYXRoLm1pbig0LCBNYXRoLmZsb29yKCh3YXZlIC0gMSkgLyAyKSArIDEpIDogMDtcblxuICAvLyBCdWlsZCBhbHRlcm5hdGluZyBzcXVhZHMgb2Ygc2NvdXRzLCBib21iZXJzLCBhbmQgYWNlc1xuICBsZXQgc2NvdXRzTGVmdCA9IHNjb3V0Q291bnQ7XG4gIGxldCBib21iZXJzTGVmdCA9IGJvbWJlckNvdW50O1xuICBsZXQgYWNlc0xlZnQgPSBhY2VDb3VudDtcblxuICB3aGlsZSAoc2NvdXRzTGVmdCA+IDAgfHwgYm9tYmVyc0xlZnQgPiAwIHx8IGFjZXNMZWZ0ID4gMCkge1xuICAgIGlmIChzY291dHNMZWZ0ID49IDMpIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC40NDtcbiAgICAgIGV2ZW50cy5wdXNoKFxuICAgICAgICB7IGRlbGF5TXM6IHQsIGtpbmQ6ICdzY291dCcsIHhSYXRpbzogY2xhbXBSYXRpbyhjZW50ZXIpIH0sXG4gICAgICAgIHsgZGVsYXlNczogdCArIDIyMCwga2luZDogJ3Njb3V0JywgeFJhdGlvOiBjbGFtcFJhdGlvKGNlbnRlciAtIDAuMTYpIH0sXG4gICAgICAgIHsgZGVsYXlNczogdCArIDIyMCwga2luZDogJ3Njb3V0JywgeFJhdGlvOiBjbGFtcFJhdGlvKGNlbnRlciArIDAuMTYpIH1cbiAgICAgICk7XG4gICAgICBzY291dHNMZWZ0IC09IDM7XG4gICAgICB0ICs9IDEyNTA7XG4gICAgfSBlbHNlIGlmIChzY291dHNMZWZ0ID4gMCkge1xuICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICBkZWxheU1zOiB0LFxuICAgICAgICBraW5kOiAnc2NvdXQnLFxuICAgICAgICB4UmF0aW86IDAuMTggKyBNYXRoLnJhbmRvbSgpICogMC42NCxcbiAgICAgIH0pO1xuICAgICAgc2NvdXRzTGVmdCAtPSAxO1xuICAgICAgdCArPSA0ODA7XG4gICAgfVxuXG4gICAgaWYgKGJvbWJlcnNMZWZ0ID4gMCkge1xuICAgICAgY29uc3QgcGFpciA9IGJvbWJlcnNMZWZ0ID49IDIgJiYgd2F2ZSA+PSAzICYmIE1hdGgucmFuZG9tKCkgPCAwLjU1O1xuICAgICAgaWYgKHBhaXIpIHtcbiAgICAgICAgZXZlbnRzLnB1c2goXG4gICAgICAgICAgeyBkZWxheU1zOiB0LCBraW5kOiAnYm9tYmVyJywgeFJhdGlvOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMTUgfSxcbiAgICAgICAgICB7IGRlbGF5TXM6IHQgKyAyODAsIGtpbmQ6ICdib21iZXInLCB4UmF0aW86IDAuNiArIE1hdGgucmFuZG9tKCkgKiAwLjE1IH1cbiAgICAgICAgKTtcbiAgICAgICAgYm9tYmVyc0xlZnQgLT0gMjtcbiAgICAgICAgdCArPSAxMzUwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgIGRlbGF5TXM6IHQsXG4gICAgICAgICAga2luZDogJ2JvbWJlcicsXG4gICAgICAgICAgeFJhdGlvOiAwLjIgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICB9KTtcbiAgICAgICAgYm9tYmVyc0xlZnQgLT0gMTtcbiAgICAgICAgdCArPSA5NTA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGFjZXNMZWZ0ID4gMCkge1xuICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICBkZWxheU1zOiB0LFxuICAgICAgICBraW5kOiAnYWNlJyxcbiAgICAgICAgeFJhdGlvOiBhY2VzTGVmdCAlIDIgPT09IDAgPyAwLjMgOiAwLjcsXG4gICAgICB9KTtcbiAgICAgIGFjZXNMZWZ0IC09IDE7XG4gICAgICB0ICs9IDEzNTA7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdGl0bGVzID0gW1xuICAgICdTUVVBRFJPTiBBTEVSVCcsXG4gICAgJ0lST04gSE9SSVpPTicsXG4gICAgJ1RFTVBFU1QgU0tJRVMnLFxuICAgICdBQ0UgSU5URVJDRVBUJyxcbiAgICAnT0NFQU4gRlVSWScsXG4gIF07XG4gIGNvbnN0IHRpdGxlID0gdGl0bGVzWyh3YXZlIC0gMikgJSB0aXRsZXMubGVuZ3RoXSA/PyBgV0FWRSAke3dhdmV9YDtcblxuICByZXR1cm4geyB3YXZlLCB0aXRsZSwgZXZlbnRzLCBzcGVlZE11bHQsIGZpcmVSYXRlTXVsdCB9O1xufVxuXG5mdW5jdGlvbiBjbGFtcFJhdGlvKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heCgwLjEyLCBNYXRoLm1pbigwLjg4LCB2KSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVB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QUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsU0FBUztBQUFBLFFBQ1QsUUFBUTtBQUFBLFVBQ04sU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxVQUN0QixPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVUsQ0FBQyxlQUFlO0FBQ3hCLHlDQUErQixVQUFVO0FBQUEsUUFDM0M7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CLENBQUM7QUFFRCxVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
