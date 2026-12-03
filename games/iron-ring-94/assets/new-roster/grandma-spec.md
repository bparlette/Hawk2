# Fighter Art Spec — ETHEL GABLE ("PURSE SWING")

- **Design Sheet:** [`grandma-design.png`](./grandma-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `grandma` | **Outfit Branch:** `grandma` | **Hair Style:** `bun_glasses` | **Prop:** `handbag`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "grandma",
  "name": "ETHEL GABLE",
  "nick": "\"PURSE SWING\"",
  "weight": "112 LBS",
  "record": "61-0 (58 KO)",
  "venue": "METRO NEON GYM",
  "arena": "metro",
  "stats": {
    "spd": 10,
    "pwr": 7,
    "chin": 5
  },
  "height": 0.84,
  "build": 0.82,
  "outfit": "grandma",
  "prop": "handbag",
  "skin": [
    "#f5cfb8",
    "#d4a38a",
    "#9c6e58"
  ],
  "hair": "#e2e6f0",
  "hairStyle": "bun_glasses",
  "headband": null,
  "trunks": [
    "#9b6bc7",
    "#5e3985",
    "#f5d6e6"
  ],
  "gloves": [
    "#f5cfb8",
    "#9c6e58",
    "#ffe8d9"
  ],
  "boots": [
    "#3d2e28",
    "#d9cfc7"
  ],
  "superName": "BRICK PURSE WHIRL"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Smallest fighter in the game (`height: 0.84, build: 0.82`) — sweet cozy silhouette with deceptive, lightning-fast reach via her handbag!
- **New `hairStyle: 'bun_glasses'`:** Silver-white hair (`hair = #e2e6f0`, `hx-1, hy-2, 10x4`) with a neat rear top bun (`drawBox(hx-4, hy-5, 5, 5, hair, '#120d1a', '#ffffff', '#b8c0d4')`), plus bright cyan-rimmed round spectacles (`hx+5, hy+4, 4x4`, `#29e3f0`) over her eye.
- **Outfit (`outfit: 'grandma'`):**
  - Lavender knit cardigan (`trunks[0] = #9b6bc7`, `#c49ce8` hi, `trunks[1] = #5e3985`) over a pale pink blouse front (`trunks[2] = #f5d6e6`, `tx+torW*0.55, shY+1, 4 x torH-2`).
  - Flared lavender floral housedress skirt (`trW * 1.25` wide, `13 * Hmod` tall) with two `2x2` floral dots (`tr2`), bare feisty hands (`gloves[0..2]`, no boxing tape), and sensible brown/beige orthopedic shoes (`boots[0..1]`).
- **Prop (`prop: 'handbag'` — Brick-Loaded Maroon Handbag, `['#8c243b', '#4f1020', '#d46a82']`):**
  - *Idle:* Dangles vertically on a 2px `#4f1020` strap from front hand (`drawBox(fx-2, fy+9, 10, 9)` with `2x2` `#ffd54a` gold clasp).
  - *Signature (Full-Extension Handbag Swing Arc):* Strap whips horizontally out `+15` units from `frontHand` to the heavy `11x10` maroon handbag at full reach (`cx + 37`), trailed by a `#ffe066` swing arc and a `#ffd54a` impact star!
- **Ground Shadow:** Compact `16 * s * 0.82` ellipse.
