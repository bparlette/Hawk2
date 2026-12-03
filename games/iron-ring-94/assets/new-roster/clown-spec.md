# Fighter Art Spec — BOBO BINKLEY ("BIG TOP")

- **Design Sheet:** [`clown-design.png`](./clown-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `clown` | **Outfit Branch:** `clown` | **Hair Style:** `clown_tufts` | **Prop:** `pie`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "clown",
  "name": "BOBO BINKLEY",
  "nick": "\"BIG TOP\"",
  "weight": "178 LBS",
  "record": "19-4 (15 KO)",
  "venue": "VEGAS GRAND COLISEUM",
  "arena": "vegas",
  "stats": {
    "spd": 7,
    "pwr": 7,
    "chin": 7
  },
  "height": 1.0,
  "build": 1.02,
  "outfit": "clown",
  "prop": "pie",
  "skin": [
    "#f7f7fc",
    "#d4d8e8",
    "#9ea6bd"
  ],
  "hair": "#ff4229",
  "hairStyle": "clown_tufts",
  "headband": null,
  "trunks": [
    "#f5c542",
    "#b88612",
    "#17b8c9"
  ],
  "gloves": [
    "#ff3b5c",
    "#a31630",
    "#ffb3c0"
  ],
  "boots": [
    "#ff3b5c",
    "#ffd54a"
  ],
  "superName": "PIE IN THE SKY"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Normal body (`height: 1.00, build: 1.02`) dominated by **GIANT OVERSIZED NOVELTY GLOVES** (`radius = 8.8 * Wmod`, ~2× standard glove size!) — that visual exaggeration IS the design.
- **New `hairStyle: 'clown_tufts'`:** White greasepaint face (`skin[0..2]`), twin bright orange-red hair puffs (`drawBox(hx-4, hy-2, 5, 6, hair)` and `drawBox(hx+1, hy-4, 5, 3, hair)`), shiny red bulb nose (`drawBox(hx+8, hy+5, 4, 4, '#ff2233', '#120d1a', '#ff99a2', '#9e0b16')`), and painted red smile (`hx+5, hy+9, 5x2`).
- **Outfit (`outfit: 'clown'`):**
  - Bright yellow polka-dot jumpsuit (`trunks[0..1]`) with teal (`trunks[2] = #17b8c9`) and red (`#ff3b5c`) `3x3` polka dots, ruffled white neck collar (`torW+2 x 4`, `#ffffff`), and long curled red clown shoes (`13x5` with gold curled toe tip `3x2`, `boots[0..1]`).
  - **Squirting Lapel Flower:** Always visible on chest front (`drawBox(tx+torW-3, shY+5, 5, 5, '#ffe44d', '#120d1a', '#fff8b8', '#c99614')` with `2x2` red center). On stun attack, fire a 2px `#54f0ff` water jet forward!
- **Signature Super (Cream Pie):** Launch a white whipped-cream pie (`10x6` `#ffffff` dome on a `12x3` `#b8c4d9` tin plate) from his giant glove.
- **Ground Shadow:** Standard `16 * s * build`.
