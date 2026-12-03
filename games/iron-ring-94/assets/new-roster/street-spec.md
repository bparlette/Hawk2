# Fighter Art Spec — DANTE CRUZ ("CROWBAR")

- **Design Sheet:** [`street-design.png`](./street-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `street` | **Outfit Branch:** `street` | **Hair Style:** `mohawk` | **Prop:** `crowbar`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "street",
  "name": "DANTE CRUZ",
  "nick": "\"CROWBAR\"",
  "weight": "188 LBS",
  "record": "27-5 (24 KO)",
  "venue": "HARBOR DOCKS CLUB",
  "arena": "harbor",
  "stats": {
    "spd": 7,
    "pwr": 9,
    "chin": 7
  },
  "height": 1.01,
  "build": 1.02,
  "outfit": "street",
  "prop": "crowbar",
  "skin": [
    "#dea178",
    "#ba7a52",
    "#824e30"
  ],
  "hair": "#1c1724",
  "hairStyle": "mohawk",
  "headband": null,
  "trunks": [
    "#2d4a73",
    "#1a2c47",
    "#c92b2b"
  ],
  "gloves": [
    "#38313b",
    "#1c181f",
    "#8a7d8f"
  ],
  "boots": [
    "#242026",
    "#706875"
  ],
  "superName": "ALLEY BREAKER"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Weapon Decision:** **RED STEEL CROWBAR** (`prop: 'crowbar'`, palette `['#e63232', '#8c1616', '#ff9e9e']`). Chosen for unmistakable hooked-J silhouette in hand AND instant visibility lying flat on the ring canvas when disarmed.
- **New `hairStyle: 'mohawk'`:** Tall central crest (`drawBox(hx+1, hy-6, 7, 6, hair, '#120d1a', '#423854', '#0e0b14')` + tip `hx+3, hy-7, 4x2`).
- **Outfit (`outfit: 'street'`):**
  - Charcoal tank top (`#221e29`) under an open sleeveless denim biker vest (`trunks[0] = #2d4a73`, `#4f7ab5` hi, `trunks[1] = #1a2c47`) with a `3x3` red back patch (`trunks[2] = #c92b2b`).
  - Denim jeans legs (`trunks[0..1]`), fingerless dark leather wraps (`gloves[0..2]`), heavy dark combat boots (`boots[0..1]`).
- **Prop Draw (In-Hand vs. Disarmed on Canvas):**
  - *In-Hand (Idle):* Diagonal red steel shaft (`drawLimbSegment(fx-2, fy+4, fx+8, fy-14, 3.0, '#e63232', '#ff9e9e', '#8c1616')`) + J-hook tip (`drawBox(fx+6, fy-16, 6, 3, '#e63232', '#120d1a', '#ff9e9e', '#8c1616')`).
  - *In-Hand (Swing):* Extended forward to `(fx+15, fy-6)` with `#ffe066` slash arc.
  - *Dropped on Canvas:* Small ground shadow (`ellipse(wx, wy+2, 10, 2.5)`) + horizontal bar (`drawBox(wx-10, wy-2, 18, 3, '#e63232', '#120d1a', '#ff9e9e', '#8c1616')`) + upright J-hook (`drawBox(wx+6, wy-4, 4, 3)`). Pulse a 1px `#ffffff` glint every 0.6s so both fighters spot the pickup.
- **Ground Shadow:** Standard `16 * s * build`.
