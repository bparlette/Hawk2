# Fighter Art Spec — BRICK MERCER ("THE ANVIL")

- **Design Sheet:** [`wwf-design.png`](./wwf-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `wwf` | **Outfit Branch:** `singlet` | **Hair Style:** `mullet_stache` | **Prop:** `None`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "wwf",
  "name": "BRICK MERCER",
  "nick": "\"THE ANVIL\"",
  "weight": "265 LBS",
  "record": "49-4 (41 KO)",
  "venue": "VEGAS GRAND COLISEUM",
  "arena": "vegas",
  "stats": {
    "spd": 6,
    "pwr": 10,
    "chin": 9
  },
  "height": 1.1,
  "build": 1.26,
  "outfit": "singlet",
  "prop": null,
  "skin": [
    "#f0b990",
    "#cf8c63",
    "#945937"
  ],
  "hair": "#d9a648",
  "hairStyle": "mullet_stache",
  "headband": "#ffd54a",
  "trunks": [
    "#7a2be0",
    "#48148c",
    "#ffd54a"
  ],
  "gloves": [
    "#ffd54a",
    "#b8860b",
    "#fff5b8"
  ],
  "boots": [
    "#f2f4fa",
    "#ffd54a"
  ],
  "superName": "ANVIL ELBOW DROP"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Tall showman powerhouse (`height: 1.10, build: 1.26`).
- **New `hairStyle: 'mullet_stache'`:** Blonde crown (`hx-2, hy-2, 12x3`), long 90s wrestling mullet flowing down behind neck (`hx-4, hy+1, 5x10` with `#ffea99` highlight strip), plus handlebar mustache (`hx+5, hy+8, 6x2` + drop `hx+4, hy+9, 2x3`). Paired with `headband: '#ffd54a'`.
- **Outfit (`outfit: 'singlet'`):**
  - Purple wrestling singlet (`trunks[0] = #7a2be0`, `#9d5cff` hi, `trunks[1] = #48148c` shadow) covering trunks + torso (`shY + 3` to `hipY + 9`) with a shoulder strap (`tx+2, shY, 3x5`) and a bright gold chest lightning bar (`trunks[2] = #ffd54a`, `tx+4, shY+6, torW-6 x 3`).
  - Gold taped fists (`gloves[0..2]`) and tall white/gold laced wrestling boots (`boots: ['#f2f4fa', '#ffd54a']`).
- **Signature Animation (Top-Rope Launch):** In climb/airborne state (`y > 0`), rotate/pose body horizontally in a flying elbow drop above the corner post & ropes, cocked front arm driving forward, trailing legs tucked, with 3 `#ffd54a` speed streaks behind him.
- **Ground Shadow:** Remains pinned at `p.groundY + 1` while `f.y` rises during corner climb and top-rope leap (shrinks slightly with altitude to telegraph landing spot).
