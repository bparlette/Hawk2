# Fighter Art Spec — HENRI DUBOIS ("THE SKILLET")

- **Design Sheet:** [`chef-design.png`](./chef-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `chef` | **Outfit Branch:** `chef` | **Hair Style:** `toque_stache` | **Prop:** `pan`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "chef",
  "name": "HENRI DUBOIS",
  "nick": "\"THE SKILLET\"",
  "weight": "174 LBS",
  "record": "21-2 (18 KO)",
  "venue": "HARBOR DOCKS CLUB",
  "arena": "harbor",
  "stats": {
    "spd": 8,
    "pwr": 8,
    "chin": 6
  },
  "height": 0.98,
  "build": 1.04,
  "outfit": "chef",
  "prop": "pan",
  "skin": [
    "#f7ccb0",
    "#db9f7d",
    "#a66c4e"
  ],
  "hair": "#3b271c",
  "hairStyle": "toque_stache",
  "headband": null,
  "trunks": [
    "#f4f6fa",
    "#c2cad9",
    "#d92b3a"
  ],
  "gloves": [
    "#2c2e38",
    "#14151c",
    "#828aa0"
  ],
  "boots": [
    "#211f26",
    "#5c5866"
  ],
  "superName": "FLAMBE SMASH"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Compact brawler (`height: 0.98, build: 1.04`) with a tall vertical chef toque giving iconic height read.
- **New `hairStyle: 'toque_stache'`:** Tall pleated white toque (`drawBox(hx-1, hy-11, 12, 11, '#f4f6fa', '#120d1a', '#ffffff', '#c2cad9')` + puffy crown `drawBox(hx-2, hy-13, 14, 5, '#ffffff', '#120d1a', '#ffffff', '#d5dce8')` + 3 vertical pleat lines in `#c2cad9`) + curled brown mustache (`hx+5, hy+8, 6x2` + curl `hx+10, hy+7, 2x2`).
- **Outfit (`outfit: 'chef'`):**
  - Double-breasted white chef jacket (`trunks[0] = #f4f6fa`, `trunks[1] = #c2cad9`), crimson neckerchief collar (`tx+2, shY, torW-4 x 3`, `trunks[2] = #d92b3a`), 3 vertical dark buttons (`2x2` in `#2c2e38`), white kitchen trousers, and dark clogs (`boots[0..1]`).
- **Prop (`prop: 'pan'` — Cast-Iron Frying Pan):**
  - *Idle Guard:* Handle extending right from lead hand (`fx+1, fy-3, 5x3`) + vertical skillet bowl (`fx+5, fy-11, 5x13`) in cast-iron palette (`#2c2e38`, `#828aa0` rim hi, `#14151c` shadow).
  - *Signature (Overhead Pan Swing):* Both arms drive high/forward (`fx = +22 * Wmod, fy = -40 * Hmod`), angling handle up-right to heavy skillet head (`drawBox(fx+8, fy-18, 12, 9)`) with a `#ffe066` metallic swing arc.
- **Ground Shadow:** Standard `16 * s * build`.
