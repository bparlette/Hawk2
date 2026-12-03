# Fighter Art Spec — EL RELAMPAGO ("SKY BOLT")

- **Design Sheet:** [`luchador-design.png`](./luchador-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `luchador` | **Outfit Branch:** `lucha` | **Hair Style:** `lucha_mask` | **Prop:** `None`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "luchador",
  "name": "EL RELAMPAGO",
  "nick": "\"SKY BOLT\"",
  "weight": "148 LBS",
  "record": "35-1 (26 KO)",
  "venue": "VEGAS GRAND COLISEUM",
  "arena": "vegas",
  "stats": {
    "spd": 10,
    "pwr": 6,
    "chin": 5
  },
  "height": 0.95,
  "build": 0.86,
  "outfit": "lucha",
  "prop": null,
  "skin": [
    "#e8ad84",
    "#c4845a",
    "#8f5736"
  ],
  "hair": "#14c4b8",
  "hairStyle": "lucha_mask",
  "headband": null,
  "trunks": [
    "#14c4b8",
    "#0a7a75",
    "#ffd54a"
  ],
  "gloves": [
    "#ffd54a",
    "#b38212",
    "#fff7b8"
  ],
  "boots": [
    "#e62e3d",
    "#ffd54a"
  ],
  "superName": "RELAMPAGO DIVE"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Leanest, fastest build (`height: 0.95, build: 0.86`). Bare sculpted torso with fluttering red neck capelet.
- **New `hairStyle: 'lucha_mask'`:** Full head turquoise mask (`drawBox(hx, hy-1, 10, 12, tr0, '#120d1a', '#5ef2e6', tr1)`), gold forehead crest (`hx+1, hy-1, 8x2`, `tr2`), gold eye-wing patch (`hx+4, hy+2, 6x4`, `tr2`), crisp white/dark eye cutout (`hx+6, hy+3, 3x2`), exposed mouth cutout (`hx+6, hy+7, 4x3` in `sk1`), and crimson back-lace strip (`hx-1, hy+2, 2x7`, `#e62e3d`).
- **Outfit (`outfit: 'lucha'`):**
  - Bare torso (`skin[0..2]`) with a short crimson shoulder capelet (`drawBox(tx-6, shY, 8, 8, '#e62e3d', '#120d1a', '#ff7a86', '#8c1420')`) that lifts `-2` units when dashing or airborne.
  - Turquoise/gold trunks (`trunks[0..2]`), gold taped fists (`gloves[0..2]`), crimson/gold lucha boots (`boots[0..1]`).
- **Signature Animation (Springboard Rope Dive):** When airborne (`y > 0`) off the side ropes, draw horizontal torpedo crossbody (legs trailing left, capelet streaming, lead arm outstretched) with `#29e3f0` speed streaks.
- **Ground Shadow:** Stays on mat at `p.groundY + 1` underneath his airborne trajectory.
