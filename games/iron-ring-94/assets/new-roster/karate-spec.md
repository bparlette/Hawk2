# Fighter Art Spec — KENZO TAKAHASHI ("IRON CRANE")

- **Design Sheet:** [`karate-design.png`](./karate-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `karate` | **Outfit Branch:** `gi` | **Hair Style:** `spiky` | **Prop:** `None`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "karate",
  "name": "KENZO TAKAHASHI",
  "nick": "\"IRON CRANE\"",
  "weight": "162 LBS",
  "record": "31-1 (22 KO)",
  "venue": "TOKYO NEON DOME",
  "arena": "tokyo",
  "stats": {
    "spd": 9,
    "pwr": 6,
    "chin": 6
  },
  "height": 1.03,
  "build": 0.9,
  "outfit": "gi",
  "prop": null,
  "skin": [
    "#f5cfb0",
    "#d8a682",
    "#a37352"
  ],
  "hair": "#171a2e",
  "hairStyle": "spiky",
  "headband": "#e62e3d",
  "trunks": [
    "#f0f0f6",
    "#bfc6d9",
    "#1c1926"
  ],
  "gloves": [
    "#f5cfb0",
    "#a37352",
    "#ffe5cf"
  ],
  "boots": [
    "#f5cfb0",
    "#a37352"
  ],
  "superName": "CRANE TEMPEST"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Lean, tall (`height: 1.03, build: 0.90`). Bladed karate guard in idle: lead hand extended (`frontHand.x = 17 * Wmod`) with rear hand chambered at hip (`backHand.x = -2 * Wmod, y = -26 * Hmod`).
- **Outfit (`outfit: 'gi'`):**
  - Legs & sleeves rendered in crisp white gi canvas (`#ffffff` hi, `trunks[0]` fill, `trunks[1]` shadow) instead of bare skin.
  - Torso drawn in `trunks[0]` (`#f0f0f6`) with open V-neck skin triangle (`+torW*0.55, shY+1, 4x6` in `sk1`) and vertical lapel fold (`1x12` in `trunks[1]`).
  - Black belt (`trunks[2] = #1c1926`) across waist (`hipY - 3`, height `3`) plus hanging belt tail (`+3, hipY, 2x7`) that sways `±1.5` units with `Math.sin(t * 10)`.
  - Bare taped hands (`drawGlove` without white boxing cuff; smaller `4.0 * Wmod` radius) and bare feet (`drawBox(fx-3, -4, 8, 4, boots[0], '#120d1a', '#ffe5cf', boots[1])`).
- **Hair & Headband:** Reuses existing `hairStyle: 'spiky'` (`#171a2e`) with crimson flowing `headband: '#e62e3d'`.
- **Signature Animation:** High snapping side-kick extends front leg horizontally to `(cx + 27, hipY - 10)` with a `#ffe066` snap streak while lead knife-hand extends to `frontHand.x = 24 * Wmod`.
- **Ground Shadow:** Standard `ellipse(sx, groundY + 1, 16 * s * build, 5.5 * s)` in `rgba(8,6,18,0.48)`.
