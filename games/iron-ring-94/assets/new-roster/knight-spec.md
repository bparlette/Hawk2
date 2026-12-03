# Fighter Art Spec — SIR ALDRIC VANE ("IRON WALL")

- **Design Sheet:** [`knight-design.png`](./knight-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `knight` | **Outfit Branch:** `knight` | **Hair Style:** `knight_helm` | **Prop:** `shield`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "knight",
  "name": "SIR ALDRIC VANE",
  "nick": "\"IRON WALL\"",
  "weight": "248 LBS",
  "record": "44-0 (31 KO)",
  "venue": "METRO NEON GYM",
  "arena": "metro",
  "stats": {
    "spd": 4,
    "pwr": 9,
    "chin": 10
  },
  "height": 1.07,
  "build": 1.16,
  "outfit": "knight",
  "prop": "shield",
  "skin": [
    "#d4dce8",
    "#8d99ad",
    "#4a5366"
  ],
  "hair": "#d92b3a",
  "hairStyle": "knight_helm",
  "headband": null,
  "trunks": [
    "#244ca8",
    "#152d6b",
    "#ffd54a"
  ],
  "gloves": [
    "#b8c4d9",
    "#5a6478",
    "#f0f5ff"
  ],
  "boots": [
    "#707c91",
    "#ffd54a"
  ],
  "superName": "FORTRESS BASH"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Armored juggernaut (`height: 1.07, build: 1.16`) whose **tall frontal steel shield** visually walls off his entire front (`y = -43 * Hmod` to `-7 * Hmod`) in idle/advance!
- **New `hairStyle: 'knight_helm'`:** Steel great-helm (`drawBox(hx-1, hy-2, 12, 13, sk1, '#120d1a', sk0, sk2)`), horizontal dark visor slit (`hx+4, hy+3, 7x2`), breathing slots, and sweeping crimson plume (`hair = #d92b3a`) flowing left off the crown.
- **Outfit (`outfit: 'knight'`):**
  - Steel plate chest (`skin[0..2]`) with royal-blue heraldic tabard (`trunks[0..1]`) and gold cross emblem (`trunks[2] = #ffd54a`), steel gauntlets (`gloves[0..2]`), and gold-trimmed sabatons (`boots[0..1]`).
- **Prop (`prop: 'shield'` — Full Frontal Tower Shield):**
  - Rendered on the leading front edge (`x = frontHand.x + 2`, `y = -43 * Hmod`, `w = 8`, `h = 36 * Hmod`): steel rim (`#b8c4d9` / `#f0f5ff` / `#5a6478`), royal-blue center (`tr0`), gold vertical stripe (`tr2`). Drives forward `+4` units with `#ffe066` impact lines on Shield-Bash!
- **EXPOSED BACK VIEW (Critical Gameplay Visual):**
  - When the player flanks behind his facing direction (or during his slow-turn / recovery window), his back reads unmistakably as unarmored **brown leather/gambeson** (`#6e462d` fill, `#9c6747` hi, `#422717` sh) with two horizontal dark strap buckles (`#382112`) and an optional flashing `#ff3b5c`/`#ffd54a` weak-side chevron when stunned or mid-turn.
- **Ground Shadow:** Standard `16 * s * build`.
