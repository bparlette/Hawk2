# Fighter Art Spec — TANK CALLAHAN ("BLITZ 94")

- **Design Sheet:** [`football-design.png`](./football-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `football` | **Outfit Branch:** `gridiron` | **Hair Style:** `football_helmet` | **Prop:** `None`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "football",
  "name": "TANK CALLAHAN",
  "nick": "\"BLITZ 94\"",
  "weight": "252 LBS",
  "record": "33-3 (29 KO)",
  "venue": "METRO NEON GYM",
  "arena": "metro",
  "stats": {
    "spd": 8,
    "pwr": 9,
    "chin": 9
  },
  "height": 1.07,
  "build": 1.32,
  "outfit": "gridiron",
  "prop": null,
  "skin": [
    "#c9885e",
    "#9e623d",
    "#6b3e22"
  ],
  "hair": "#1e3a7a",
  "hairStyle": "football_helmet",
  "headband": null,
  "trunks": [
    "#1e3a7a",
    "#10214a",
    "#f5c542"
  ],
  "gloves": [
    "#f5c542",
    "#9e7614",
    "#fff2a6"
  ],
  "boots": [
    "#1a1e2e",
    "#f5c542"
  ],
  "superName": "FOURTH & GOAL"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Helmet Decision:** **HELMET-ON** (`hairStyle: 'football_helmet'`). Makes the gridiron silhouette 100% instant at 16-bit scale and sells the head-down blitz charge.
- **New `hairStyle: 'football_helmet'`:** Navy shell (`drawBox(hx-1, hy-2, 13, 12, tr0, '#120d1a', '#4468b8', tr1)`), gold center stripe (`hx+2, hy-2, 6x2`, `tr2`), gold side bolt (`hx+3, hy+2, 4x3`), and silver-gray facemask cage protruding right (`drawBox(hx+9, hy+4, 4, 6, '#8c96ab', '#120d1a', '#dce4f5', '#4c5466')` with two `3x1` dark horizontal bar gaps).
- **Outfit (`outfit: 'gridiron'`):**
  - Oversized football shoulder pads extending 3 units wider on both sides of torso (`drawBox(tx-3, shY-3, torW+6, 8, tr0, '#120d1a', '#4468b8', tr1)`) with gold pad trim (`tr2`).
  - Navy `#94` jersey torso with crisp white chest numeral block (`tx+5, shY+7, 6x6`), gold football pants (`tr2` hi/mid on legs), gold receiver gloves (`gloves[0..2]`), and dark/gold cleats (`boots[0..1]`).
- **Signature Animation (Shoulder-Charge Tackle):** Drop `bob = +7`, drive torso forward (`lean = +11`), tuck helmet (`headX = +5, headY = +4`), pull hands tight to chest/hips, and emit `afterimages` in `#f5c542` during the `dash` blitz!
- **Ground Shadow:** Widens 20% during low charge (`19 * s * build`).
