# Fighter Art Spec — RAIDEN OSHIMA ("MOUNTAIN")

- **Design Sheet:** [`sumo-design.png`](./sumo-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `sumo` | **Outfit Branch:** `mawashi` | **Hair Style:** `topknot` | **Prop:** `None`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "sumo",
  "name": "RAIDEN OSHIMA",
  "nick": "\"MOUNTAIN\"",
  "weight": "385 LBS",
  "record": "42-2 (30 KO)",
  "venue": "TOKYO NEON DOME",
  "arena": "tokyo",
  "stats": {
    "spd": 4,
    "pwr": 10,
    "chin": 10
  },
  "height": 1.08,
  "build": 1.48,
  "outfit": "mawashi",
  "prop": null,
  "skin": [
    "#f2c5a2",
    "#d19874",
    "#9c6344"
  ],
  "hair": "#181520",
  "hairStyle": "topknot",
  "headband": null,
  "trunks": [
    "#b81d2e",
    "#6e0d19",
    "#f5c542"
  ],
  "gloves": [
    "#f2c5a2",
    "#9c6344",
    "#ffe1c9"
  ],
  "boots": [
    "#f2c5a2",
    "#9c6344"
  ],
  "superName": "QUAKE SHIKO"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Largest `build` on the entire roster (`build: 1.48, height: 1.08`). Low planted wide stance (`bob = +3`, knees bent).
- **New `hairStyle: 'topknot'`:** Standard dark hairline (`hx-1, hy-2, 11x4`) + sideburns (`hx-1, hy, 3x6`), topped by a chonmage bun (`drawBox(hx+1, hy-6, 7, 4, hair, '#120d1a', '#3a344a', '#0d0a12')`) with a `2x1` gold tie (`#f5c542`) at `(hx+3, hy-3)`.
- **Outfit (`outfit: 'mawashi'`):**
  - Bare massive torso (`torW = 15 * 1.48 ≈ 22` units wide!) using `skin[0..2]`.
  - Deep crimson mawashi waist wrap (`hipY - 4`, height `13 * Hmod`) in `trunks[0]` (`#b81d2e`) / `trunks[1]` (`#6e0d19`), gold waistband (`trunks[2] = #f5c542`, height `3`), plus hanging front ceremonial *sagari* flap (`drawBox(+1, hipY+1, 6, 10, tr0, '#120d1a', tr2, tr1)`).
  - Bare open hands (`drawGlove` without boxing cuff) and bare planted feet (`8x4` in `boots[0..1]`).
- **Signature Animation:** Double-palm *tsuppari* thrust pitches torso forward (`lean = +7`), thrusts both open palms (`frontHand.x = 26 * Wmod`, `backHand.x = 18 * Wmod`), and stomps front foot on super.
- **Ground Shadow:** Scales automatically with `build: 1.48` (`shadW ≈ 23.7 * s`), visibly wider than any other fighter.
