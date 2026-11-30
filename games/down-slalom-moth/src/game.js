// DOWN SLALOM — game orchestration.
// One timed run: summit lodge -> village banner. Clean gates build a
// streak (rising ting pitch, time bonuses), misses cost +3 s, arriving
// at a section ledge too hot costs a crash (+5 s, back to the ledge).
// Finish grades the adjusted time; then the floodlit NIGHT SLALOM.

import { buildCourse, GRADES, MISS_PENALTY, CRASH_PENALTY, STREAK_BONUS_EACH, NEARMISS_BONUS } from './levels.js';
import { Descent } from './physics.js';
import { SlalomRenderer } from './renderer.js';
import { SlalomAudio } from './audio.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHORT = params.has('short');

const audio = new SlalomAudio();
let course, descent, renderer;
let state = 'ready'; // ready | running | crash | finished
let elapsed = 0, penalties = 0, bonuses = 0;
let clean = 0, missed = 0, crashes = 0, nearMisses = 0, streak = 0, bestStreak = 0;
let timeScale = 1, slowmoT = 0, crashT = 0, finishSlowDone = false;
let input = { left: false, right: false };
let lastTs = 0, started = false;

const fmt = t => {
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
};
const adjusted = () => elapsed + penalties - bonuses;

function banner(text, sub = '', ms = 1400, cls = '') {
  const b = $('banner');
  b.innerHTML = `${text}${sub ? `<div class="banner-sub">${sub}</div>` : ''}`;
  b.className = 'show ' + cls;
  clearTimeout(banner._t);
  banner._t = setTimeout(() => { b.className = ''; }, ms);
}

function setup(night) {
  course = buildCourse({ night, short: SHORT });
  if (renderer) { renderer.renderer.dispose(); }
  renderer = new SlalomRenderer($('game-canvas'), course);
  elapsed = 0; penalties = 0; bonuses = 0;
  clean = 0; missed = 0; crashes = 0; nearMisses = 0; streak = 0; bestStreak = 0;
  timeScale = 1; slowmoT = 0; finishSlowDone = false;
  descent = new Descent(course, {
    onStart: () => { started = true; audio.countGo(); },
    onGateClean: g => {
      clean++; streak++; bestStreak = Math.max(bestStreak, streak);
      if (streak >= 3) bonuses += STREAK_BONUS_EACH;
      audio.gateClean(streak);
      if (streak >= 3) banner(`×${streak} CLEAN`, streak >= 6 ? 'the gates are singing' : '', 800, 'good');
      updateHUD();
    },
    onGateMiss: () => {
      missed++; streak = 0; penalties += MISS_PENALTY;
      audio.gateMiss();
      banner('MISS', `+${MISS_PENALTY}s penalty`, 900, 'bad');
      renderer.emitSpray(descent.x, descent.y, 22, 1.2);
      updateHUD();
    },
    onNearMiss: () => {
      nearMisses++; bonuses += NEARMISS_BONUS;
      audio.nearMiss();
      updateHUD();
    },
    onObstacleHit: () => { streak = 0; audio.obstacle(); renderer.emitSpray(descent.x, descent.y, 10, 1); },
    onSection: s => {
      audio.section();
      banner(s.name, s.idx === 0 ? '' : 'mind your speed at the ledge', 1300);
    },
    onCrash: (sec, d) => {
      crashes++; streak = 0; penalties += CRASH_PENALTY;
      state = 'crash'; crashT = 1.5; slowmoT = 0.8;
      audio.crash();
      renderer.emitSpray(d.x, d.y, 46, 1.8);
      banner('CRASH!', `into the netting · +${CRASH_PENALTY}s`, 1500, 'bad');
      updateHUD();
    },
    onFinish: () => {
      state = 'finished';
      audio.finish();
      renderer.celebrate(descent.x, descent.y);
      setTimeout(() => renderer.celebrate(descent.x, descent.y - 120), 450);
      showResults();
    },
  });
  started = false;
  state = 'ready';
  $('overlay').style.display = 'flex';
  $('results').style.display = 'none';
  $('ov-title').textContent = night ? 'NIGHT SLALOM' : 'DOWN SLALOM';
  $('ov-sub').textContent = night
    ? 'Floodlit. Tighter gates. Same mountain, sharper teeth.'
    : 'Summit lodge to the village lights. Carve the gates clean — arrive at the ledges cool.';
  updateHUD();
}

function nextGate() {
  return course.allGates.find(g => g.state === 'pending' && g.y > descent.y - 30) || null;
}

function updateHUD() {
  $('ui-time').textContent = fmt(adjusted());
  $('ui-streak').textContent = streak >= 2 ? `×${streak} CLEAN` : '';
  $('ui-gates').textContent = `${clean}✓ ${missed}✗`;
  $('ui-adj').textContent = `pen +${penalties.toFixed(0)}s · bonus −${bonuses.toFixed(1)}s`;
  $('ui-section').textContent = descent ? descent.section.name : '';
}

function showResults() {
  const t = adjusted();
  const grade = GRADES.find(g => t <= g.max) || GRADES[GRADES.length - 1];
  $('res-grade').textContent = grade.label;
  $('res-line').textContent =
    `${course.night ? 'Night slalom' : 'Run'} complete — ${fmt(t)} adjusted ` +
    `(raw ${fmt(elapsed)}, +${penalties.toFixed(0)}s penalties, −${bonuses.toFixed(1)}s style)`;
  $('res-stats').textContent =
    `Gates ${clean} clean / ${missed} missed · best streak ×${bestStreak} · near misses ${nearMisses} · crashes ${crashes}`;
  $('btn-night').style.display = course.night ? 'none' : 'inline-block';
  $('results').style.display = 'flex';
}

function startRun() {
  audio.unlock();
  $('overlay').style.display = 'none';
  $('results').style.display = 'none';
  state = 'running';
  banner(course.sections[0].name, 'carve!', 1000);
}

function frame(ts) {
  requestAnimationFrame(frame);
  const rawDt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  // slow-mo: schuss + finish approach + crash beat
  let targetScale = 1;
  if (state === 'crash') targetScale = 0.25;
  else if (descent && !descent.finished) {
    const sec = descent.section;
    if (sec.name === 'THE SCHUSS' && descent.speed > 500) targetScale = 0.55;
    if (course.finishY - descent.y < 620 && descent.y > course.villageY - 200) targetScale = 0.5;
  }
  timeScale += (targetScale - timeScale) * Math.min(1, rawDt * 5);
  const dt = rawDt * timeScale;

  if (state === 'running' || state === 'crash') {
    if (state === 'crash') {
      crashT -= rawDt;
      if (crashT <= 0) { descent.resetToSectionStart(); state = 'running'; banner(descent.section.name, 'back on the ledge — cooler this time', 1100); }
    } else {
      const sub = Math.max(1, Math.ceil(dt / 0.0084));
      for (let i = 0; i < sub; i++) descent.step(dt / sub, input);
      if (started) { elapsed += dt; }
      if ((frame._hudT = (frame._hudT || 0) + rawDt) > 0.1) { frame._hudT = 0; updateHUD(); }
    }
  }
  audio.update(
    descent ? Math.min(1, descent.speed / 1150) : 0,
    descent ? Math.abs(descent.carve) * Math.min(1, descent.speed / 700) : 0, rawDt);
  renderer.update(rawDt, descent, input, nextGate(), {
    sectionName: descent.section.name,
    finishing: course.finishY - descent.y < 700,
  });
}

// ---------- input: carve keys + touch halves; both = brake
const keyMap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
window.addEventListener('keydown', e => {
  if (keyMap[e.code]) { input[keyMap[e.code]] = true; e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'Enter') {
    if (state === 'ready') startRun();
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => { if (keyMap[e.code]) input[keyMap[e.code]] = false; });

function bindZone(id, side) {
  const el = $(id);
  const on = e => { e.preventDefault(); audio.unlock(); input[side] = true; el.classList.add('active'); };
  const off = e => { e.preventDefault(); input[side] = false; el.classList.remove('active'); };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off);
  el.addEventListener('pointercancel', off);
}
bindZone('zone-left', 'left');
bindZone('zone-right', 'right');

$('btn-start').addEventListener('click', startRun);
$('btn-again').addEventListener('click', () => { setup(course.night); startRun(); });
$('btn-night').addEventListener('click', () => { setup(true); startRun(); });
window.addEventListener('resize', () => renderer && renderer.resize());
// gesture guards
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

setup(false);
requestAnimationFrame(frame);

// ---------- debug / QA hooks
window.__SLALOM = {
  get state() { return state; },
  get descent() { return descent; },
  get course() { return course; },
  stats: () => ({
    state, elapsed, penalties, bonuses, adjusted: adjusted(),
    clean, missed, crashes, nearMisses, streak, bestStreak,
    section: descent.section.name, sectionIdx: descent.sectionIdx,
    x: Math.round(descent.x), y: Math.round(descent.y), speed: Math.round(descent.speed),
    gatesTotal: course.allGates.length,
    gatesResolved: course.allGates.filter(g => g.state !== 'pending').length,
  }),
  nextGate: () => nextGate(),
  startRun,
  setup,
  teleport: y => { descent.y = y; descent.vy = 0; descent.vx = 0; },
  setSpeed: v => { const s = Math.hypot(descent.vx, descent.vy); if (s < 1) { descent.vx = 0; descent.vy = v; } else { descent.vx *= v / s; descent.vy *= v / s; } },
  setInput: (l, r) => { input.left = !!l; input.right = !!r; },
};
