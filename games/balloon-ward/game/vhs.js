/* BALLOON WARD — the VHS layer. Same hand-written post plumbing pattern as Hospital Escape's
   game/post.js (scene -> render target -> composite quad, three r128 core only), but the composite
   is a camcorder, not a wounded eye: chromatic fringing, scanlines, a rolling tracking band that
   tears the picture sideways as it passes, tape noise + dropouts, a warm blown-out grade and a
   soft vignette. Uniforms: slow (bullet-time: edges close in, colour drains a touch, grain thickens),
   hurt (red edge pulse), kick (one-frame tracking jolt on a pop). Toggle: u.on = 0 renders clean. */
(function(){
'use strict';
var P = window.BWVHS = {};
var VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
P.create = function(renderer, scene, camera){
  var rt = null, W = 1, H = 1;
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  qs.add(quad); quad.frustumCulled = false;
  var comp = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VS,
    uniforms: { tC: { value: null }, res: { value: new THREE.Vector2() }, time: { value: 0 }, on: { value: 1 },
      slow: { value: 0 }, hurt: { value: 0 }, kick: { value: 0 } },
    fragmentShader: [
      'uniform sampler2D tC; uniform vec2 res; uniform float time, on, slow, hurt, kick; varying vec2 vUv;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'vec3 tap(vec2 uv){ return texture2D(tC, clamp(uv, 0.001, 0.999)).rgb; }',
      'void main(){',
      '  vec2 uv = vUv;',
      // tracking band: a band ~9% of frame height rolls slowly up the picture; inside it the
      // image shears sideways and the luma wobbles — plus a hard jolt when kick fires (a pop).
      '  float band = fract(time * 0.045);',
      '  float bd = abs(uv.y - band); bd = min(bd, 1.0 - bd);',
      '  float inBand = smoothstep(0.055, 0.0, bd);',
      '  float tear = (hash(vec2(floor(uv.y * 90.0), floor(time * 24.0))) - 0.5) * 0.012;',
      '  uv.x += on * (inBand * (0.009 + tear * 0.5) + kick * (hash(vec2(floor(uv.y * 140.0), floor(time * 31.0))) - 0.5) * 0.028);',
      '  uv.y += on * kick * (hash(vec2(floor(time * 47.0), 3.7)) - 0.5) * 0.006;',
      // chromatic aberration, growing toward the corners like a cheap camcorder lens
      '  vec2 c = uv - 0.5; float r2 = dot(c, c);',
      '  float ca = on * (0.0016 + 0.006 * r2) + slow * 0.0015;',
      '  vec3 col; col.r = tap(uv + c * ca).r; col.g = tap(uv).g; col.b = tap(uv - c * ca).b;',
      // warm VHS grade: lifted, slightly milky blacks, hot highlights, gentle saturation push
      '  col = col * 1.13 + vec3(0.012, 0.006, 0.0);',
      '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
      '  col = mix(vec3(l), col, 1.12 - slow * 0.25);',
      '  col = mix(col, col * vec3(1.05, 1.0, 0.94), 0.55);',
      // scanlines + aperture-grille shimmer
      '  float sl = 0.955 + 0.045 * sin(uv.y * res.y * 3.14159);',
      '  col *= mix(1.0, sl, on * 0.85);',
      '  col *= 1.0 - on * 0.03 * sin(uv.x * res.x * 3.14159);',
      // tape noise, dropouts, grain (thicker in slow-mo)
      '  float n = hash(uv * res + fract(time) * 371.0);',
      '  col += on * (n - 0.5) * (0.05 + slow * 0.05);',
      '  float drop = step(0.9975, hash(vec2(floor(uv.y * 160.0), floor(time * 18.0))));',
      '  col = mix(col, vec3(l) * 1.4, on * drop * 0.6);',
      '  col *= 1.0 - on * inBand * 0.12;',
      // vignette: always soft; slow-mo closes it in; hurt pulses it red
      '  float vig = smoothstep(0.95, 0.35, length(c * vec2(1.15, 1.3))) ;',
      '  col *= mix(0.84, 1.0, vig) - slow * (1.0 - vig) * 0.25;',
      '  col = mix(col, vec3(0.45, 0.02, 0.02), hurt * (1.0 - vig) * 0.55);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'].join('\n') });
  function size(){ var v = new THREE.Vector2(); renderer.getDrawingBufferSize(v); if(v.x === W && v.y === H && rt) return; W = v.x; H = v.y;
    if(rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
  var post = { u: comp.uniforms,
    render: function(t){ size(); renderer.setRenderTarget(rt); renderer.render(scene, camera);
      comp.uniforms.tC.value = rt.texture; comp.uniforms.res.value.set(W, H); comp.uniforms.time.value = t;
      quad.material = comp; renderer.setRenderTarget(null); renderer.render(qs, qc); } };
  return post; };
})();
