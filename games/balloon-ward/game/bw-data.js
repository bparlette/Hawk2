/* BALLOON WARD — level data in Hospital Escape's contract shapes (HE.DATA).
   The environment layout is St. Mercer Memorial's ground floor verbatim from Hospital Escape's
   game/level1.js — Corridor B, the Cafeteria and Ward 2 (Recovery) — the three connected rooms
   that form this game's one arena. world.js builds them exactly as it does for the base game.
   Only the arena rooms are listed: the rest of the hospital is not built. */
(function(){
'use strict';
var G = -12;   // ground floor (Hospital Escape's convention: Ward 4B upstairs is y = 0)
var paths = [
  // only used by world.js's cafeteria builder (keeps its tables off the old rail line)
  { id: 'g_caf', vehicle: 'chair', points: [[16, G, -116], [23, G, -116], [28, G, -111.5], [34, G, -111], [39.5, G, -119], [45, G, -116]], events: [] }
];
var env = {
  floors: { upper: 0, ground: G },
  zones: [
    { kind: 'hall', y: G, a: [-1.8, -116], b: [22, -116], w: 3.6, h: 3.0, name: 'CORRIDOR B', caps: ['a'], doorsL: [14.5], doorsR: [7], props: [['gurney', 9, -114.6, 1.57]], signs: [['CAFETERIA', 20.5, -116]] },
    { kind: 'cafeteria', y: G, min: [22, G, -128], max: [46, G + 4, -104], glassX: 22, doorZ: -116, counterX: 43.8 },
    { kind: 'ward', y: G, min: [46, G, -133], max: [62, G + 3, -110] }
  ]
};
window.HE = window.HE || {};
window.HE.DATA = { version: 'bw-data-1', level: 1, title: 'St. Mercer Memorial — Ward 2', paths: paths, env: env,
  tuning: { weapons: { smg: { mag: 30, reloadTime: 1.1, damage: 10, rate: 10, auto: true } },
            enemies: { orderly: { hp: 20, speed: 2.6 }, doctor: { hp: 20, speed: 3.3 }, patient: { hp: 40, speed: 1.7 } } } };
})();
