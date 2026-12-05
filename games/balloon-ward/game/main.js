/* BALLOON WARD — a slow-mo balloon-pop shooter on the Hospital Escape chassis.
   Reused from St. Mercer Memorial (games/hospital-escape): engine/core.js (HE + the one input
   abstraction), game/art.js (the parametric cast + props + the SMG), game/world.js (the hospital
   builder) and its level data shapes (game/bw-data.js). New here: first-person ward defence,
   bullet-time, balloon bodies that POP, and the VHS layer (game/vhs.js).
   The joke is latex and air: nobody bleeds, everybody pops. */
(function(){
'use strict';
var A = window.HEART, W = window.HEWORLD, V = THREE.Vector3, Q = new URLSearchParams(location.search);
var $ = function(id){ return document.getElementById(id); };
var clamp = HE.clamp, lerp = HE.lerp;
// ------------------------------------------------------------------ renderer / scene
var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * 0.85);
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.38;
$('game').appendChild(renderer.domElement);
var scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0e11);
scene.fog = new THREE.Fog(0x141a1e, 16, 68);
var camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.05, 300);
var hemi = new THREE.HemisphereLight(0xcdd9e4, 0x4a443c, 1.0); scene.add(hemi);
var sun = new THREE.DirectionalLight(0xdfe8ff, 0.5); sun.position.set(20, 40, 10); scene.add(sun); scene.add(sun.target);
var flashLight = new THREE.PointLight(0xffd59a, 0, 9, 2); scene.add(flashLight);
var popLight = new THREE.PointLight(0xffffff, 0, 7, 2); scene.add(popLight);
function resize(){ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
// ------------------------------------------------------------------ the hospital (base game's builder + data)
var worldRoot = W.build(scene, HE.DATA);
// Ward 2's south wall is not part of the base ward builder (the waiting room closes it in the
// full hospital); this arena ends at the ward, so close it here with the same wall material.
(function(){ var t = A.tex.wall.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1);
  var m = new THREE.Mesh(new THREE.PlaneGeometry(16, 3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  m.position.set(54, -12 + 1.5, -133 + 0.02); m.rotation.y = Math.PI; scene.add(m); worldRoot.add(m); })();
var post = window.BWVHS ? BWVHS.create(renderer, scene, camera) : null;
// ------------------------------------------------------------------ arena data
var FLOOR = -12, EYE = 1.58;
var WALK = [   // walkable rects [x0, z0, x1, z1]: corridor B, the glass link, cafeteria, the ward door link, ward 2
  [-0.6, -117.55, 21.4, -114.45], [21.4, -117.3, 23.2, -114.7], [23.2, -127.4, 45.2, -104.6],
  [45.2, -117.35, 46.8, -114.65], [46.8, -132.4, 61.4, -110.6] ];
function inWalk(x, z, r){ for(var i = 0; i < WALK.length; i++){ var w = WALK[i]; if(x > w[0] + r && x < w[2] - r && z > w[1] + r && z < w[3] - r) return true; } return false; }
function roomOf(x, z){ if(x < 21.4) return 0; if(x > 46.8) return 2; return 1; }
var DOORS = { '0-1': new V(22.3, FLOOR, -116), '1-2': new V(46, FLOOR, -116) };
function doorBetween(a, b){ if(a === b) return null; var k = Math.min(a, b) + '-' + Math.max(a, b); return DOORS[k] || null; }
// solid furniture (replicates world.js's cafeteria table grid + counter, and the ward desks)
var SOLIDS = [];   // {x0,z0,x1,z1} boxes and {x,z,r} circles
(function(){ var pts = HE.DATA.paths[0].points.map(function(p){ return [p[0], p[2]]; });
  function pathDist(x, z){ var best = 1e9; for(var i = 0; i < pts.length - 1; i++){ var ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1], vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1); best = Math.min(best, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return best; }
  for(var x = 25; x < 41.8; x += 3.4) for(var zt = -125.5; zt < -105.5; zt += 3.2){ if(pathDist(x, zt) < 2.1) continue; SOLIDS.push({ x0: x - 0.68, z0: zt - 0.48, x1: x + 0.68, z1: zt + 0.48 }); }
  SOLIDS.push({ x0: 43.25, z0: -126.1, x1: 44.35, z1: -116.3 });   // the cafeteria counter
  [[50, -112.5], [50, -120], [61, -112.5], [61, -126], [49, -127], [53.5, -128]].forEach(function(p){ SOLIDS.push({ x: p[0], z: p[1], r: 0.95 }); });
})();
function collide(p, r){   // push a circle (p = Vector3 on the floor) out of the solids
  for(var i = 0; i < SOLIDS.length; i++){ var s = SOLIDS[i];
    if(s.r){ var dx = p.x - s.x, dz = p.z - s.z, d2 = dx * dx + dz * dz, rr = s.r + r; if(d2 < rr * rr && d2 > 1e-8){ var d = Math.sqrt(d2); p.x = s.x + dx / d * rr; p.z = s.z + dz / d * rr; } }
    else { var nx = clamp(p.x, s.x0, s.x1), nz = clamp(p.z, s.z0, s.z1), ddx = p.x - nx, ddz = p.z - nz, dd = ddx * ddx + ddz * ddz;
      if(dd < r * r){ if(dd < 1e-8){ p.x = s.x1 + r; } else { var dl = Math.sqrt(dd); p.x = nx + ddx / dl * r; p.z = nz + ddz / dl * r; } } } } }
// ------------------------------------------------------------------ audio (procedural, base game's patterns; master runs through a
// lowpass whose cutoff follows the time scale — slow-mo literally sounds slower)
var AC = null, master = null, masterLP = null, noiseBuf = null;
function audioUnlock(){ try { if(navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(e){}
  if(!AC){ var C = window.AudioContext || window.webkitAudioContext; if(!C) return; AC = new C();
    masterLP = AC.createBiquadFilter(); masterLP.type = 'lowpass'; masterLP.frequency.value = 16000; masterLP.connect(AC.destination);
    master = AC.createGain(); master.gain.value = 0.5; master.connect(masterLP);
    var b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0); }
  if(AC.state !== 'running') AC.resume(); }
['pointerdown', 'touchend'].forEach(function(ev){ addEventListener(ev, audioUnlock, { passive: true }); });
document.addEventListener('visibilitychange', function(){ if(AC && !document.hidden) AC.resume(); });
function noiseSrc(){ if(!noiseBuf){ noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); var d = noiseBuf.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } var s = AC.createBufferSource(); s.buffer = noiseBuf; return s; }
function env(node, a, d, peak){ var g = AC.createGain(), t = AC.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); node.connect(g); g.connect(master); return g; }
var sfx = {
  shot: function(){ if(!AC) return; var n = noiseSrc(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; n.connect(f); env(f, 0.002, 0.11, 0.85); n.start(); n.stop(AC.currentTime + 0.25);
    var o = AC.createOscillator(); o.frequency.setValueAtTime(150, AC.currentTime); o.frequency.exponentialRampToValueAtTime(48, AC.currentTime + 0.1); env(o, 0.002, 0.12, 0.55); o.start(); o.stop(AC.currentTime + 0.18); },
  eshot: function(){ if(!AC) return; var n = noiseSrc(), f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; n.connect(f); env(f, 0.002, 0.09, 0.22); n.start(); n.stop(AC.currentTime + 0.15); },
  dry: function(){ if(!AC) return; var o = AC.createOscillator(); o.type = 'square'; o.frequency.value = 2100; env(o, 0.001, 0.03, 0.12); o.start(); o.stop(AC.currentTime + 0.05); },
  reload: function(){ if(!AC) return; [0, 0.14, 0.3].forEach(function(dt, i){ var o = AC.createOscillator(); o.type = 'square'; o.frequency.value = i === 2 ? 1500 : 900; var g = AC.createGain(), t = AC.currentTime + dt; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.09); }); },
  squeak: function(){ if(!AC) return; var o = AC.createOscillator(); o.type = 'sine', o.frequency.setValueAtTime(1150, AC.currentTime); o.frequency.exponentialRampToValueAtTime(1750, AC.currentTime + 0.07); env(o, 0.004, 0.08, 0.1); o.start(); o.stop(AC.currentTime + 0.12); },
  // THE POP: a latex snap (noise burst through a falling bandpass), the air leaving (a sine blip
  // diving 750 -> 130 Hz), and a papery after-tick. Pitch climbs with the combo — chains sing.
  pop: function(combo, big){ if(!AC) return; var t = AC.currentTime, k = (1 + Math.min(combo, 14) * 0.045) * (big ? 0.82 : 1);
    var n = noiseSrc(), f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(2900 * k, t); f.frequency.exponentialRampToValueAtTime(320 * k, t + 0.09); n.connect(f); env(f, 0.001, 0.1, big ? 1.0 : 0.8); n.start(); n.stop(t + 0.16);
    var o = AC.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(760 * k, t); o.frequency.exponentialRampToValueAtTime(125 * k, t + 0.085); env(o, 0.001, 0.1, 0.65); o.start(); o.stop(t + 0.14);
    var n2 = noiseSrc(), f2 = AC.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 3800; n2.connect(f2); var g2 = AC.createGain(); g2.gain.setValueAtTime(0.0001, t + 0.03); g2.gain.exponentialRampToValueAtTime(0.16, t + 0.045); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); n2.connect(g2); g2.connect(master); n2.start(t + 0.02); n2.stop(t + 0.16); },
  hurt: function(){ if(!AC) return; var o = AC.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(95, AC.currentTime); o.frequency.exponentialRampToValueAtTime(52, AC.currentTime + 0.22); env(o, 0.005, 0.24, 0.65); o.start(); o.stop(AC.currentTime + 0.3); },
  bonk: function(){ if(!AC) return; var o = AC.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(320, AC.currentTime); o.frequency.exponentialRampToValueAtTime(880, AC.currentTime + 0.06); env(o, 0.003, 0.09, 0.3); o.start(); o.stop(AC.currentTime + 0.13); },
  ding: function(){ if(!AC) return; [880, 1174].forEach(function(fq, i){ var o = AC.createOscillator(); o.frequency.value = fq; env(o, 0.01, 0.4, 0.16); o.start(AC.currentTime + i * 0.12); o.stop(AC.currentTime + 0.6 + i * 0.12); }); },
  whoosh: function(down){ if(!AC) return; var n = noiseSrc(), f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(down ? 3200 : 500, AC.currentTime); f.frequency.exponentialRampToValueAtTime(down ? 420 : 2600, AC.currentTime + 0.28); n.connect(f); env(f, 0.02, 0.3, 0.3); n.start(); n.stop(AC.currentTime + 0.4); }
};
// ------------------------------------------------------------------ sprite FX helpers (base game's glow-sprite pattern)
function glowTex(c0, c1){ var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c0); gr.addColorStop(0.35, c1); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
var TX = { flash: glowTex('rgba(255,255,230,1)', 'rgba(255,180,60,.8)'), tracer: glowTex('rgba(255,255,240,1)', 'rgba(255,220,140,.7)'),
  red: glowTex('rgba(255,240,240,1)', 'rgba(255,30,20,.95)'), puff: glowTex('rgba(255,255,255,.85)', 'rgba(230,235,240,.35)'), glint: glowTex('rgba(255,255,255,1)', 'rgba(180,220,255,.8)') };
var fx = [];
function sprite(tex, pos, size, life, o){ var m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: (o && o.normal) ? THREE.NormalBlending : THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  m.position.copy(pos); m.scale.setScalar(size); scene.add(m); var f = Object.assign({ o: m, life: life, t: 0, size: size, vel: null, grow: 0 }, o || {}); fx.push(f); return f; }
function tracerFx(from, to, col, life, width){ var dir = to.clone().sub(from), L = dir.length(); var g = new THREE.Mesh(new THREE.PlaneGeometry(width || 0.045, L), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  g.position.copy(from).add(to).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize()); scene.add(g); fx.push({ o: g, life: life || 0.07, t: 0, fadeMat: true }); }
function stepFx(dt){ for(var i = fx.length - 1; i >= 0; i--){ var f = fx[i]; f.t += dt; var k = f.t / f.life;
    if(f.vel){ f.o.position.addScaledVector(f.vel, dt); if(f.grav) f.vel.y -= f.grav * dt; }
    if(f.grow) f.o.scale.setScalar(f.size * (1 + f.grow * k));
    if(f.o.material) f.o.material.opacity = (f.alpha == null ? 1 : f.alpha) * (1 - k);
    if(k >= 1){ scene.remove(f.o); if(f.o.material) f.o.material.dispose(); if(f.o.geometry) f.o.geometry.dispose(); fx.splice(i, 1); } }
  flashLight.intensity = Math.max(0, flashLight.intensity - dt * 34); popLight.intensity = Math.max(0, popLight.intensity - dt * 26); }
// ------------------------------------------------------------------ the POP: rubber shards + fluttering latex scraps, pooled
var SHARD_GEO = new THREE.TetrahedronGeometry(0.05), SCRAP_GEO = (function(){ var g = new THREE.PlaneGeometry(0.17, 0.12, 3, 1), p = g.attributes.position; for(var i = 0; i < p.count; i++){ var x = p.getX(i); p.setZ(i, Math.sin((x / 0.17 + 0.5) * Math.PI) * 0.045); } g.computeVertexNormals(); return g; })();
var shards = [];
function shardPool(geo, n){ var arr = []; for(var i = 0; i < n; i++){ var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, side: THREE.DoubleSide })); m.visible = false; scene.add(m); var s = { m: m, t: 0, life: 0, vel: new V(), av: new V(), on: false, scrap: geo === SCRAP_GEO }; arr.push(s); shards.push(s); } return arr; }
var shardSet = shardPool(SHARD_GEO, 200), scrapSet = shardPool(SCRAP_GEO, 70);
function burst(set, pos, colHex, n, spd, up, life, size){ var col = new THREE.Color(colHex), done = 0;
  for(var i = 0; i < set.length && done < n; i++){ var s = set[i]; if(s.on) continue; s.on = true; s.t = 0; s.life = life * (0.7 + Math.random() * 0.6);
    s.m.visible = true; s.m.position.copy(pos); s.m.position.x += (Math.random() - 0.5) * 0.4; s.m.position.y += (Math.random() - 0.5) * 0.7; s.m.position.z += (Math.random() - 0.5) * 0.4;
    var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), v = spd * (0.35 + Math.random() * 0.85);
    s.vel.set(Math.sin(ph) * Math.cos(th) * v, Math.abs(Math.cos(ph)) * v * up + Math.random() * 1.2, Math.sin(ph) * Math.sin(th) * v);
    s.av.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    var c = col.clone(); if(Math.random() < 0.3) c.lerp(new THREE.Color(0xffffff), 0.45); if(Math.random() < 0.2) c.multiplyScalar(0.6);
    s.m.material.color.copy(c); var sc = size * (0.7 + Math.random() * 0.7); s.m.scale.setScalar(sc); s.baseScale = sc; done++; } }
function stepShards(dt){ for(var i = 0; i < shards.length; i++){ var s = shards[i]; if(!s.on) continue; s.t += dt; var k = s.t / s.life;
    if(k >= 1){ s.on = false; s.m.visible = false; continue; }
    if(s.scrap){   // latex scraps: burst out, then flutter — drag, sway, slow fall, settle on the floor
      var fl = Math.max(0, 1 - s.t * 1.6); s.vel.multiplyScalar(1 - Math.min(1, dt * (s.t < 0.25 ? 0.4 : 2.6)));
      s.vel.y -= 3.4 * dt * (s.t < 0.25 ? 1 : 0.55); if(s.t >= 0.25) s.vel.y = Math.max(s.vel.y, -0.55);
      s.m.position.addScaledVector(s.vel, dt); s.m.position.x += Math.sin(s.t * 9 + i) * 0.35 * dt; s.m.position.z += Math.cos(s.t * 7.7 + i * 1.3) * 0.3 * dt;
      s.m.rotation.x += s.av.x * dt * (0.4 + fl); s.m.rotation.y += s.av.y * dt * (0.4 + fl); s.m.rotation.z += s.av.z * dt * 0.5;
      if(s.m.position.y < FLOOR + 0.03){ s.m.position.y = FLOOR + 0.03; s.vel.set(0, 0, 0); s.av.multiplyScalar(0.8); }
      if(k > 0.75) s.m.scale.setScalar(s.baseScale * (1 - (k - 0.75) * 2.4));
    } else { s.vel.y -= 7.5 * dt; s.m.position.addScaledVector(s.vel, dt); s.m.rotation.x += s.av.x * dt; s.m.rotation.y += s.av.y * dt; s.m.rotation.z += s.av.z * dt;
      if(s.m.position.y < FLOOR + 0.03){ s.m.position.y = FLOOR + 0.03; s.vel.y = Math.abs(s.vel.y) * 0.35; s.vel.x *= 0.7; s.vel.z *= 0.7; }
      if(k > 0.6) s.m.scale.setScalar(s.baseScale * (1 - (k - 0.6) * 1.8)); } } }

// ------------------------------------------------------------------ balloon bodies: the hospital cast, inflated + latexed
var BALLOON_COLS = [0xff4757, 0x2ed573, 0x1e90ff, 0xffa502, 0xeccc68, 0xff6b81, 0x7bed9f, 0x70a1ff, 0xf368e0, 0x48dbfb];
var latexCache = {};
function latexMat(colHex, lum){ var key = colHex + '|' + lum.toFixed(2); if(latexCache[key]) return latexCache[key];
  var c = new THREE.Color(colHex), f = 0.38 + 0.8 * lum; c.multiplyScalar(f); if(lum > 0.72) c.lerp(new THREE.Color(0xffffff), (lum - 0.72) * 2.2);
  var m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.24, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.35 });
  latexCache[key] = m; return m; }
function balloonify(p, colHex){ var J = p.userData.J;
  p.traverse(function(o){ if(!o.isMesh) return; var mt = o.material;
    if(o.geometry && o.geometry.type === 'CircleGeometry') return;              // contact shadow stays
    if(mt && mt.map) { mt.roughness = 0.3; return; }                            // the patient's gown print stays, goes glossy
    if(mt && mt.metalness > 0.4) return;                                        // guns / buckles stay metal
    var lum = 0.5; if(mt && mt.color) lum = 0.299 * mt.color.r + 0.587 * mt.color.g + 0.114 * mt.color.b;
    o.material = latexMat(colHex, lum);
    if(o.geometry && o.geometry.type === 'SphereGeometry') o.scale.multiplyScalar(1.22);        // heads + chest balls swell
    else if(o.geometry && o.geometry.type === 'CylinderGeometry'){ o.scale.x *= 1.16; o.scale.z *= 1.16; } });   // limbs + torso plump
  if(J && J.head){ var knot = A.cyl(0.012, 0.03, 0.05, latexMat(colHex, 0.25), 0, 0.27, 0, J.head, 8); knot.rotation.z = 0.3; }   // the knot on top
  return p; }
var castN = 0;
function makeBalloon(kind){ var p, col = BALLOON_COLS[castN % BALLOON_COLS.length];
  if(kind === 'doctor') p = A.person({ height: 1.78, build: 1.06, skin: 0xd9a98c, top: 0x5d8fa8, bottom: 0x30343c, hair: 0x4a3423, hairStyle: 'short', coat: 0xf2f2ee, gun: 'smg', shoes: 0x222222 });
  else if(kind === 'patient') p = A.cast.bystander('patient', castN);
  else p = A.cast.staff(castN);
  castN++; balloonify(p, col); p.userData.balloonCol = col; return p; }
// ------------------------------------------------------------------ game state
var G = { started: false, over: false, time: 0, timeScale: 1, slowmo: false, slowHeld: false, meter: 100, meterIdle: 0,
  hitstop: 0, score: 0, combo: 0, comboT: 0, bestCombo: 0, wave: 0, waveState: 'idle', waveT: 0, toSpawn: 0, spawnT: 0, spawned: 0,
  hp: 100, hurtPulse: 0, shake: 0, kills: 0 };
var best = { score: 0, combo: 0 }; try { var bb = JSON.parse(localStorage.getItem('bw_best') || 'null'); if(bb) best = bb; } catch(e){}
function saveBest(){ best.score = Math.max(best.score, G.score); best.combo = Math.max(best.combo, G.bestCombo); try { localStorage.setItem('bw_best', JSON.stringify(best)); } catch(e){} }
// ------------------------------------------------------------------ player
var player = { pos: new V(29, FLOOR, -116), yaw: -Math.PI / 2, pitch: 0, mag: 30, reloadT: 0, fireCool: 0, bobT: 0, recoil: 0 };
var MAG = HE.DATA.tuning.weapons.smg.mag;
// the viewmodel: a first-person SMG in the cast gun builder's form language (receiver, curved
// mag, grip, stock — art.js gunMesh shapes), built at view scale in a lighter gunmetal so it
// reads as a silhouette against the ward instead of a black blob.
var vm = new THREE.Group();
(function(){ var gm = A.mat(0x33383d, { metalness: 0.65, roughness: 0.38 }), dk = A.mat(0x1d1f22, { metalness: 0.5, roughness: 0.5 });
  A.box(0.075, 0.115, 0.52, gm, 0, 0, -0.08, vm);                                   // receiver
  A.cyl(0.021, 0.021, 0.3, dk, 0, 0.025, -0.47, vm, 10).rotation.x = Math.PI / 2;   // barrel
  A.box(0.03, 0.05, 0.05, dk, 0, 0.03, -0.6, vm);                                  // muzzle brake
  var mag = A.box(0.045, 0.19, 0.07, dk, 0, -0.13, -0.16, vm); mag.rotation.x = 0.28;   // curved mag
  var grip = A.box(0.045, 0.13, 0.06, dk, 0, -0.11, 0.1, vm); grip.rotation.x = -0.3;
  A.box(0.05, 0.09, 0.2, gm, 0, -0.01, 0.26, vm);                                  // stock
  A.box(0.012, 0.05, 0.012, dk, 0, 0.085, -0.3, vm);                               // front post
  A.box(0.05, 0.03, 0.012, dk, 0, 0.075, 0.05, vm); })();                          // rear sight
vm.position.set(0.17, -0.23, -0.62); camera.add(vm); scene.add(camera);   // x 0.17: inside the portrait half-FOV (~20°) as well as landscape
var vmMuzzle = new THREE.Object3D(); vmMuzzle.position.set(0, 0.03, -0.66); vm.add(vmMuzzle);
function playerEye(){ return new V(player.pos.x, FLOOR + EYE, player.pos.z); }
function playerFwd(){ return new V(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch)); }
// ------------------------------------------------------------------ enemies
var enemies = [], hitProxies = [], shots = [];   // shots = incoming enemy projectiles
var SPAWNS = [ new V(54, FLOOR, -121), new V(58.5, FLOOR, -113), new V(49, FLOOR, -128), new V(44.6, FLOOR, -110.5), new V(44.6, FLOOR, -122), new V(7, FLOOR, -114.6), new V(14.5, FLOOR, -117.4), new V(2, FLOOR, -116) ];
var EK = HE.DATA.tuning.enemies;
function spawnEnemy(kind){ var p = makeBalloon(kind), sp = SPAWNS[Math.floor(Math.random() * SPAWNS.length)];
  p.position.copy(sp); scene.add(p); W.openDoorNear(sp, 3.2);
  var e = { role: 'bw' + castN, kind: kind, mesh: p, pos: p.position, hp: EK[kind].hp, alive: true, t: 0, inflate: 0, fireT: 1.4 + Math.random() * 1.4,
    aimT: 0, flinchT: 0, bonkT: 0, phase: Math.random() * 6.28, col: p.userData.balloonCol, shooter: kind !== 'patient' };
  p.userData.hitRole = e;
  var mkProxy = function(w, h, d, y, head){ var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    m.position.y = y; m.userData.hit = { e: e, head: head }; p.add(m); hitProxies.push(m); return m; };
  mkProxy(0.66, 1.25, 0.46, 0.95, false); mkProxy(0.42, 0.44, 0.42, 1.68, true);
  enemies.push(e); return e; }
function removeEnemy(e){ var i = enemies.indexOf(e); if(i >= 0) enemies.splice(i, 1);
  for(var j = hitProxies.length - 1; j >= 0; j--) if(hitProxies[j].userData.hit.e === e) hitProxies.splice(j, 1);
  if(e.mesh.parent) e.mesh.parent.remove(e.mesh); }
function enemyCenter(e){ return e.pos.clone().setY(FLOOR + 1.05); }
var _pv = new V();
function popup(text, worldPos, cls){ _pv.copy(worldPos).project(camera); if(_pv.z > 1) return;
  var d = document.createElement('div'); d.className = 'pop ' + (cls || ''); d.textContent = text;
  d.style.left = ((_pv.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - _pv.y) / 2 * innerHeight) + 'px';
  $('pops').appendChild(d); setTimeout(function(){ d.remove(); }, 900); }
// THE POP — the whole game in one function
function popEnemy(e, head){ e.alive = false; var c = enemyCenter(e);
  burst(shardSet, c, e.col, head ? 34 : 26, 4.6, 0.75, 0.8, 1.0);
  burst(scrapSet, c, e.col, head ? 8 : 6, 3.1, 0.8, 2.6, 1.0);
  sprite(TX.puff, c, 0.7, 0.32, { grow: 2.6, normal: true, alpha: 0.75 });
  popLight.position.copy(c); popLight.color.set(e.col); popLight.intensity = 2.4;
  G.hitstop = Math.max(G.hitstop, head ? 0.075 : 0.055); if(post) post.u.kick.value = 1;
  G.combo++; G.comboT = 2.5; G.bestCombo = Math.max(G.bestCombo, G.combo);
  G.meter = Math.min(100, G.meter + (head ? 20 : 14));
  var pts = (head ? 250 : 100) + 25 * Math.min(G.combo - 1, 12); G.score += pts; G.kills++;
  popup('+' + pts + (head ? ' HEADPOP!' : ''), c.clone().setY(FLOOR + 1.9), head ? 'quick' : '');
  sfx.pop(G.combo, head); removeEnemy(e); updateHUD(); }
function hitEnemy(e, dmg, head){ if(!e.alive || e.inflate < 0.6) return; e.hp -= dmg;
  if(e.hp <= 0){ popEnemy(e, head); return; }
  e.flinchT = 0.22; sfx.squeak();   // a hit that doesn't pop: flinch + squeak + a visible swell
  e.mesh.scale.setScalar(e.inflate * 1.07); }
function stepEnemies(dt){ var P = player.pos;
  for(var i = enemies.length - 1; i >= 0; i--){ var e = enemies[i]; if(!e.alive) continue; e.t += dt;
    if(e.inflate < 1){ e.inflate = Math.min(1, e.inflate + dt / 0.42); var k = e.inflate, s = k < 0.7 ? 0.2 + 0.8 * (k / 0.7) : 1 + Math.sin((k - 0.7) / 0.3 * Math.PI) * 0.09; e.mesh.scale.setScalar(s); if(e.inflate >= 1) e.mesh.scale.setScalar(1); continue; }
    e.flinchT = Math.max(0, e.flinchT - dt); e.bonkT = Math.max(0, e.bonkT - dt);
    var d = P.clone().sub(e.pos); d.y = 0; var dist = d.length(); d.normalize();
    e.mesh.rotation.y = Math.atan2(d.x, d.z);
    // route through the doorways when the player is in another room
    var myRoom = roomOf(e.pos.x, e.pos.z), pRoom = roomOf(P.x, P.z), target = P, door = doorBetween(myRoom, pRoom);
    if(door) target = door;
    var td = target.clone().sub(e.pos); td.y = 0; var tdist = td.length(); td.normalize();
    var stopAt = door ? 0.4 : (e.shooter ? 7.5 + (e.phase % 2) : 1.55);
    var moving = tdist > stopAt;
    if(moving){ var sp = EK[e.kind].speed * (e.flinchT > 0 ? 0.35 : 1);
      e.pos.addScaledVector(td, Math.min(sp * dt, tdist - stopAt * 0.6)); collide(e.pos, 0.38);
      if(!inWalk(e.pos.x, e.pos.z, -0.4)){ e.pos.addScaledVector(td, -sp * dt); }   // never leave the arena
    }
    // separation: balloons jostle, they don't stack
    for(var j = 0; j < enemies.length; j++){ if(j === i) continue; var o = enemies[j]; if(!o.alive) continue;
      var sx = e.pos.x - o.pos.x, sz = e.pos.z - o.pos.z, sd = sx * sx + sz * sz; if(sd < 0.64 && sd > 1e-6){ var sl = Math.sqrt(sd); e.pos.x += sx / sl * (0.8 - sl) * 0.5; e.pos.z += sz / sl * (0.8 - sl) * 0.5; } }
    // pose: the base cast's own library
    var wob = 1 + Math.sin(G.time * 2.3 + e.phase) * 0.016;
    if(e.flinchT > 0){ A.pose(e.mesh, 'hurt', 0); e.mesh.scale.setScalar(Math.max(0.9, wob - e.flinchT * 0.3)); }
    else { e.mesh.scale.setScalar(wob);
      if(!e.shooter) A.pose(e.mesh, moving ? 'run' : 'aim', e.t * 1.15 + e.phase);
      else A.pose(e.mesh, moving ? 'aimWalk' : 'aim', e.t * 1.3 + e.phase); }
    // ---- attack
    if(e.shooter && !door && dist < 17 && e.t > 0.8){ e.fireT -= dt;
      if(e.aimT > 0){ e.aimT -= dt;   // the tell: muzzle glint while it lines up the shot (the base game's aimTell)
        if(Math.random() < 0.55){ var mz = A.muzzleWorld(e.mesh, new V()); if(mz) sprite(TX.glint, mz, 0.3 + Math.random() * 0.18, 0.05); }
        if(e.aimT <= 0) enemyShoot(e); }
      else if(e.fireT <= 0 && !moving){ if(losClear(e.pos, P)){ e.aimT = 0.45; } else e.fireT = 0.4; } }
    else if(!e.shooter && !door && dist < 1.8 && e.bonkT <= 0){ e.bonkT = 1.25; sfx.bonk(); damagePlayer(9, e.pos);   // the patient bonk: a headbutt from a balloon
      e.pos.addScaledVector(d, -0.9); } } }
// line of sight between two floor points at chest height (world geometry blocks)
var ray = new THREE.Raycaster();
function losClear(a, b){ var from = new V(a.x, FLOOR + 1.35, a.z), to = new V(b.x, FLOOR + 1.3, b.z), dir = to.clone().sub(from), L = dir.length();
  ray.set(from, dir.normalize()); ray.far = L - 0.4; var hits = ray.intersectObjects(worldRoot.children, true);
  for(var i = 0; i < hits.length; i++){ if(hits[i].distance < L - 0.4) return false; } return true; }
function enemyShoot(e){ e.fireT = (e.kind === 'doctor' ? 1.9 : 2.3) * (0.8 + Math.random() * 0.45);
  var from = A.muzzleWorld(e.mesh, new V()); if(!from) from = e.pos.clone().setY(FLOOR + 1.35);
  var hit = Math.random() < 0.3, eye = playerEye(), to = eye.clone(); to.y -= 0.15;
  if(!hit){ to.x += (Math.random() - 0.5) * 2.6; to.y = Math.max(FLOOR + 0.1, to.y + (Math.random() - 0.7) * 1.4); to.z += (Math.random() - 0.5) * 2.6; }
  var head = new THREE.Sprite(new THREE.SpriteMaterial({ map: hit ? TX.red : TX.tracer, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  head.scale.setScalar(hit ? 0.5 : 0.26); head.position.copy(from); scene.add(head);
  shots.push({ from: from, to: to, t: 0, dur: Math.max(0.05, from.distanceTo(to) / 24), hit: hit, head: head, src: e.pos.clone() });
  sfx.eshot(); sprite(TX.flash, from, 0.4, 0.06); }
function stepShots(dt){ for(var i = shots.length - 1; i >= 0; i--){ var s = shots[i]; s.t += dt; var k = Math.min(1, s.t / s.dur);
    s.head.position.copy(s.from).lerp(s.to, k);
    if(k >= 1){ scene.remove(s.head); s.head.material.dispose(); shots.splice(i, 1);
      if(s.hit && playerEye().distanceTo(s.to) < 1.05) damagePlayer(5, s.from); } } }
function damagePlayer(n, fromPos){ if(G.over || !G.started) return; G.hp = Math.max(0, G.hp - n); G.hurtPulse = Math.min(1, G.hurtPulse + n / 22); G.shake = Math.min(1, G.shake + n / 26);
  sfx.hurt(); updateHUD(); if(G.hp <= 0) gameOver(); }

// ------------------------------------------------------------------ player actions
var worldHitMeshes = worldRoot.children;
function startReload(){ if(player.reloadT > 0 || player.mag === MAG) return; player.reloadT = HE.DATA.tuning.weapons.smg.reloadTime; sfx.reload(); }
function shoot(){ var W = HE.DATA.tuning.weapons.smg;
  if(player.mag <= 0){ sfx.dry(); startReload(); return; }
  player.mag--; player.fireCool = 1 / W.rate; player.recoil = Math.min(1, player.recoil + 0.55);
  ray.setFromCamera({ x: 0, y: 0 }, camera); ray.far = 80;
  var hits = ray.intersectObjects(hitProxies, false), eHit = hits.length ? hits[0] : null;
  var wHits = ray.intersectObjects(worldHitMeshes, true), wDist = wHits.length ? wHits[0].distance : 80;
  var muzzle = new V(); vmMuzzle.getWorldPosition(muzzle);
  var end;
  if(eHit && eHit.distance < wDist){ end = eHit.point; var info = eHit.object.userData.hit; hitEnemy(info.e, W.damage * (info.head ? 2 : 1), info.head); }
  else end = ray.ray.at(Math.min(wDist, 80), new V());
  tracerFx(muzzle, end, 0xffe6a8, G.timeScale < 0.6 ? 0.3 : 0.07, 0.05);
  sprite(TX.flash, muzzle, 0.5, 0.055); flashLight.position.copy(muzzle); flashLight.intensity = 1.7;
  sfx.shot(); if(player.mag === 0) startReload(); updateHUD(); }
function stepPlayer(dtR, dtP){   // dtR real seconds (look), dtP player-time seconds (move/fire)
  // movement: stick merged with keyboard (the gptouch getInput pattern), rotated by yaw.
  // Convention: mz < 0 = forward (stick pushed up / W). World forward = (-sin yaw, -cos yaw),
  // world right = (cos yaw, -sin yaw). The player moves at near-real speed even in bullet time.
  var kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  var ky = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  var mx = stick ? inp.move.x : kx, mz = stick ? inp.move.y : ky, sp = 4.35 * dtP;
  if(mx || mz){ var s = Math.sin(player.yaw), c = Math.cos(player.yaw);
    var nx = player.pos.x + (mx * c + mz * s) * sp, nz = player.pos.z + (-mx * s + mz * c) * sp;
    var ox = player.pos.x, oz = player.pos.z;
    if(inWalk(nx, nz, 0.35)){ player.pos.x = nx; player.pos.z = nz; }
    else if(inWalk(nx, oz, 0.35)) player.pos.x = nx; else if(inWalk(ox, nz, 0.35)) player.pos.z = nz;
    collide(player.pos, 0.35); player.bobT += dtP * 2.1; }
  if(player.reloadT > 0){ player.reloadT -= dtP; if(player.reloadT <= 0){ player.reloadT = 0; player.mag = MAG; updateHUD(); } }
  player.fireCool = Math.max(0, player.fireCool - dtP);
  if(inp.fire && player.fireCool <= 0 && player.reloadT <= 0) shoot();
  player.recoil = Math.max(0, player.recoil - dtP * 7);
  // camera
  var bobY = (mx || mz) ? Math.sin(player.bobT * 4.4) * 0.028 : 0;
  camera.position.set(player.pos.x + (Math.random() - 0.5) * G.shake * 0.05, FLOOR + EYE + bobY + (Math.random() - 0.5) * G.shake * 0.04, player.pos.z);
  camera.rotation.order = 'YXZ'; camera.rotation.y = player.yaw; camera.rotation.x = player.pitch + player.recoil * 0.011; camera.rotation.z = (mx ? -mx * 0.012 : 0);
  vm.position.z = -0.62 + player.recoil * 0.07; vm.position.y = -0.23 + player.recoil * 0.03 + Math.sin(player.bobT * 4.4) * ((mx || mz) ? 0.006 : 0.0015);
  vm.rotation.x = player.recoil * 0.16; }
// ------------------------------------------------------------------ waves
var KIND_ROT = ['orderly', 'orderly', 'patient', 'orderly', 'doctor', 'orderly', 'patient', 'doctor'];
function startWave(n){ G.wave = n; G.toSpawn = Math.min(4 + 2 * (n - 1), 16); G.spawned = 0; G.spawnT = 0.5; G.waveState = 'spawning';
  showBanner('WAVE ' + n, 'title', 1500); updateHUD(); }
function stepWaves(dt){ if(G.waveState === 'spawning'){ G.spawnT -= dt;
    if(G.spawnT <= 0 && G.toSpawn > 0 && enemies.length < 7){ G.spawnT = Math.max(0.45, 1.05 - G.wave * 0.05); G.toSpawn--;
      var kind = KIND_ROT[G.spawned % KIND_ROT.length]; if(G.wave < 2 && kind === 'doctor') kind = 'orderly';
      spawnEnemy(kind); G.spawned++; if(G.toSpawn <= 0) G.waveState = 'fighting'; } }
  else if(G.waveState === 'fighting' && enemies.length === 0){ G.waveState = 'cleared'; G.waveT = 3.0;
    G.hp = Math.min(100, G.hp + 10); G.meter = Math.min(100, G.meter + 30); showBanner('WARD CLEAR', 'title', 1600); sfx.ding(); updateHUD(); }
  else if(G.waveState === 'cleared'){ G.waveT -= dt; if(G.waveT <= 0) startWave(G.wave + 1); } }
// ------------------------------------------------------------------ HUD
function showBanner(text, cls, ms){ var b = $('banner'); b.textContent = text; b.className = 'show ' + (cls || ''); clearTimeout(showBanner.t); showBanner.t = setTimeout(function(){ b.className = ''; }, ms || 1600); }
function updateHUD(){ $('hpbar').style.width = G.hp + '%'; $('hpbar').style.background = G.hp < 30 ? '#e2493e' : '#f2f2ee';
  $('score').textContent = G.score; $('wave').textContent = 'WAVE ' + Math.max(1, G.wave); $('best').textContent = 'BEST ' + Math.max(best.score, G.score);
  $('ammo').textContent = player.reloadT > 0 ? '···' : player.mag; $('meterbar').style.width = G.meter + '%';
  var cb = $('combo'); if(G.combo >= 2){ cb.textContent = '×' + G.combo + ' POP CHAIN'; cb.style.opacity = 1; cb.style.transform = 'scale(' + (1 + Math.min(0.35, G.combo * 0.02)) + ')'; } else cb.style.opacity = 0; }
function gameOver(){ G.over = true; saveBest(); if(document.exitPointerLock) document.exitPointerLock();
  $('cardTitle').textContent = 'FLAT. LITERALLY.';
  $('cardBody').innerHTML = 'The ward got you in wave ' + G.wave + '.<br><br>SCORE <b>' + G.score + '</b> · POPS <b>' + G.kills + '</b> · BEST CHAIN <b>×' + G.bestCombo + '</b><br>BEST SCORE <b>' + best.score + '</b>';
  $('card').style.display = 'flex'; }
function resetGame(){ for(var i = enemies.length - 1; i >= 0; i--) removeEnemy(enemies[i]);
  shots.forEach(function(s){ scene.remove(s.head); }); shots = []; fx.forEach(function(f){ scene.remove(f.o); }); fx = [];
  shards.forEach(function(s){ s.on = false; s.m.visible = false; });
  Object.assign(G, { over: false, time: 0, timeScale: 1, meter: 100, hitstop: 0, score: 0, combo: 0, comboT: 0, bestCombo: 0, wave: 0, waveState: 'idle', hp: 100, hurtPulse: 0, shake: 0, kills: 0, slowToggle: false });
  Object.assign(player, { pos: new V(29, FLOOR, -116), yaw: -Math.PI / 2, pitch: 0, mag: MAG, reloadT: 0, fireCool: 0 });
  updateHUD(); startWave(1); }
// ------------------------------------------------------------------ input: gptouch pattern (floating stick left half, drag-aim right,
// circular buttons bottom-right at z >= 1100), mouse + pointer lock on desktop, keyboard merged.
var inp = { move: { x: 0, y: 0 }, fire: false };
var stick = null, aimDrag = null, keys = {}, locked = false;
function isUI(e){ return e.target.closest && e.target.closest('.btn,#card,#start,#hud button'); }
addEventListener('pointerdown', function(e){ audioUnlock(); if(isUI(e) || !G.started || G.over) return;
  if(e.pointerType === 'mouse'){ if(!locked && e.target === renderer.domElement){ renderer.domElement.requestPointerLock && renderer.domElement.requestPointerLock(); } inp.fire = true; return; }
  if(e.clientX < innerWidth / 2 && !stick){ stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; var s = $('stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; }
  else if(!aimDrag) aimDrag = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, { passive: true });
addEventListener('pointermove', function(e){
  if(e.pointerType === 'mouse' && locked){ player.yaw -= e.movementX * 0.0023; player.pitch = clamp(player.pitch - e.movementY * 0.0023, -1.3, 1.3); return; }
  if(stick && e.pointerId === stick.id){ var dx = clamp((e.clientX - stick.x) / 52, -1, 1), dy = clamp((e.clientY - stick.y) / 52, -1, 1);
    inp.move.x = dx; inp.move.y = dy; $('stick').firstChild.style.transform = 'translate(' + dx * 32 + 'px,' + dy * 32 + 'px)'; return; }
  if(aimDrag && e.pointerId === aimDrag.id){ player.yaw -= (e.clientX - aimDrag.x) / innerWidth * 2.7; player.pitch = clamp(player.pitch - (e.clientY - aimDrag.y) / innerHeight * 2.7, -1.3, 1.3); aimDrag.x = e.clientX; aimDrag.y = e.clientY; } });
function up(e){ if(stick && e.pointerId === stick.id){ stick = null; inp.move.x = inp.move.y = 0; $('stick').style.display = 'none'; }
  if(aimDrag && e.pointerId === aimDrag.id) aimDrag = null; if(e.pointerType === 'mouse') inp.fire = false; }
addEventListener('pointerup', up); addEventListener('pointercancel', up);
document.addEventListener('pointerlockchange', function(){ locked = document.pointerLockElement === renderer.domElement; if(!locked) inp.fire = false; });
document.addEventListener('dblclick', function(e){ e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange'].forEach(function(n){ document.addEventListener(n, function(e){ e.preventDefault(); }, { passive: false }); });
document.addEventListener('touchmove', function(e){ if(e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', function(e){ e.preventDefault(); });
function bindBtn(id, down, upFn){ var b = $(id); b.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); audioUnlock(); down(); });
  if(upFn) ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ b.addEventListener(n, upFn); }); }
bindBtn('fire', function(){ inp.fire = true; }, function(){ inp.fire = false; });
bindBtn('slow', function(){ G.slowToggle = !G.slowToggle; sfx.whoosh(G.slowToggle); $('slow').classList.toggle('on', G.slowToggle); });
bindBtn('reload', function(){ startReload(); });
bindBtn('vhsBtn', function(){ if(post){ post.u.on.value = post.u.on.value > 0.5 ? 0 : 1; $('vhsBtn').classList.toggle('off', post.u.on.value < 0.5); $('rec').style.opacity = post.u.on.value > 0.5 ? 1 : 0; } });
addEventListener('keydown', function(e){ keys[e.code] = true; if(e.code === 'KeyR') startReload(); if(e.code === 'Space'){ inp.fire = true; e.preventDefault(); } });
addEventListener('keyup', function(e){ keys[e.code] = false; if(e.code === 'Space') inp.fire = false; });
$('startBtn').addEventListener('click', function(){ audioUnlock(); $('start').style.display = 'none'; G.started = true; resetGame(); });
$('cardBtn').addEventListener('click', function(){ $('card').style.display = 'none'; resetGame(); });
// camcorder clock (the VHS overlay): real date, running time, blinking REC handled in CSS
setInterval(function(){ var d = new Date(), M = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'], h = d.getHours(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  $('clock').textContent = ap + ' ' + ('0' + h).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + '\n' + M[d.getMonth()] + '. ' + ('0' + d.getDate()).slice(-2) + ' ' + d.getFullYear(); }, 250);
// ------------------------------------------------------------------ main loop: two clocks. The world runs on sim time
// (bullet-time 0.25x, hitstop ~0.08x); the player's hands run on player time, which never drops
// below 0.55x — you aim in real time while the ward crawls.
var last = performance.now(), vhsT = 0;
function frame(now){ requestAnimationFrame(frame); if (window.__bwFreeze) { last = now; return; } var dtR = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; simulate(dtR); }   // max(0,...): rAF timestamps can lag performance.now() after a hitch — a negative dtR would run every decay backwards (kick/hurt/shake growing on their own)
function simulate(dtR){ vhsT += dtR;
  var slowWant = (G.slowToggle || keys.ShiftLeft || keys.ShiftRight) && G.meter > 0 && G.started && !G.over;
  if(slowWant && !G.slowmo) sfx.whoosh(true); if(!slowWant && G.slowmo && G.slowToggle){ G.slowToggle = false; $('slow').classList.remove('on'); }
  G.slowmo = !!slowWant;
  var target = G.slowmo ? 0.25 : 1; G.timeScale += (target - G.timeScale) * Math.min(1, dtR * 7);
  if(G.slowmo){ G.meter = Math.max(0, G.meter - 26 * dtR); G.meterIdle = 0; if(G.meter <= 0){ G.slowToggle = false; $('slow').classList.remove('on'); } }
  else { G.meterIdle += dtR; if(G.meterIdle > 1.2) G.meter = Math.min(100, G.meter + 5 * dtR); }
  if(G.comboT > 0){ G.comboT -= dtR; if(G.comboT <= 0 && G.combo){ G.combo = 0; updateHUD(); } }
  var eff = G.timeScale; if(G.hitstop > 0){ G.hitstop -= dtR; eff = Math.min(eff, 0.09); }
  var dtS = dtR * eff, dtP = dtR * (G.hitstop > 0 ? eff : Math.max(G.timeScale, 0.55));
  G.time += dtS;
  if(G.started && !G.over){ stepPlayer(dtR, dtP); stepEnemies(dtS); stepShots(dtS); stepWaves(dtS); }
  stepFx(dtR); stepShards(dtS); W.update(dtS, G.time);
  G.hurtPulse = Math.max(0, G.hurtPulse - dtR * 1.5); G.shake = Math.max(0, G.shake - dtR * 2.2);
  if(post){ post.u.slow.value = (1 - G.timeScale) / 0.75; post.u.hurt.value = G.hurtPulse; post.u.kick.value = Math.max(0, post.u.kick.value - dtR * 6); }
  if(AC && masterLP) masterLP.frequency.value += (((1 - G.timeScale) / 0.75 > 0.05 ? 950 : 16000) - masterLP.frequency.value) * Math.min(1, dtR * 9);
  var fovT = 66 + (1 - G.timeScale) / 0.75 * 8; if(Math.abs(camera.fov - fovT) > 0.05){ camera.fov += (fovT - camera.fov) * Math.min(1, dtR * 8); camera.updateProjectionMatrix(); }
  $('meterbar').style.width = G.meter + '%'; $('meterbar').style.background = G.slowmo ? '#7bed9f' : '#f2f2ee';
  if(post) post.render(vhsT); else renderer.render(scene, camera); }
requestAnimationFrame(frame);
// boot camera: sit in the ward behind the start card
camera.position.copy(playerEye()); camera.rotation.order = 'YXZ'; camera.rotation.y = player.yaw;
// ------------------------------------------------------------------ verification hooks (the base game's __dbg pattern)
window.__bw = { G: G, player: player, enemies: enemies,
  start: function(){ if(!G.started){ $('start').style.display = 'none'; G.started = true; } $('card').style.display = 'none'; resetGame(); },
  aimAt: function(e){ var c = enemyCenter(e), eye = playerEye(), d = c.sub(eye); player.yaw = Math.atan2(-d.x, -d.z); player.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); },
  nearest: function(){ var best = null, bd = 1e9; enemies.forEach(function(e){ if(!e.alive) return; var d = e.pos.distanceTo(player.pos); if(d < bd){ bd = d; best = e; } }); return best; },
  fire: function(on){ inp.fire = !!on; }, slow: function(on){ G.slowToggle = !!on; },
  snap: function(){ simulate(0.0001); return renderer.domElement.toDataURL('image/png'); },   // same-task render+readback: a clean frame even on a starved GPU
  vhs: function(on){ if(post) post.u.on.value = on ? 1 : 0; }, uni: function(){ return post ? { on: post.u.on.value, kick: +post.u.kick.value.toFixed(2), hurt: +post.u.hurt.value.toFixed(2), slow: +post.u.slow.value.toFixed(2) } : null; },
  ff: function(secs, autopilot){ var n = Math.round(secs * 60);
    for(var i = 0; i < n; i++){ if(autopilot){ var e = this.nearest(); if(e) this.aimAt(e); inp.fire = !!e && G.over === false; }
      simulate(1 / 60); if(G.over) break; }
    last = performance.now(); inp.fire = false;
    return { score: G.score, kills: G.kills, wave: G.wave, hp: G.hp, alive: enemies.length, combo: G.bestCombo, meter: Math.round(G.meter), ts: +G.timeScale.toFixed(2) }; } };
updateHUD();
})();
