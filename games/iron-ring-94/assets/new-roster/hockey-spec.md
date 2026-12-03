# Fighter Art Spec — GORDIE MCGRATH ("SIN BIN")

- **Design Sheet:** [`hockey-design.png`](./hockey-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `hockey` | **Outfit Branch:** `hockey` | **Hair Style:** `hockey_flow` | **Prop:** `stick`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "hockey",
  "name": "GORDIE MCGRATH",
  "nick": "\"SIN BIN\"",
  "weight": "222 LBS",
  "record": "28-6 (25 KO)",
  "venue": "HARBOR DOCKS CLUB",
  "arena": "harbor",
  "stats": {
    "spd": 8,
    "pwr": 8,
    "chin": 9
  },
  "height": 1.05,
  "build": 1.18,
  "outfit": "hockey",
  "prop": "stick",
  "skin": [
    "#f5c4a8",
    "#d6997a",
    "#9e664b"
  ],
  "hair": "#5c341d",
  "hairStyle": "hockey_flow",
  "headband": null,
  "trunks": [
    "#c92434",
    "#7d121e",
    "#f2f4fa"
  ],
  "gloves": [
    "#f5c4a8",
    "#9e664b",
    "#ffe3d1"
  ],
  "boots": [
    "#1b1e29",
    "#c8e4ff"
  ],
  "superName": "CROSS-CHECK RUSH"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Broad-shouldered enforcer (`height: 1.05, build: 1.18`) on unmistakable steel-bladed ice skates.
- **New `hairStyle: 'hockey_flow'`:** Swept-back brown hockey flow (`hx-2, hy-3, 12x4` + back flow `hx-4, hy+1, 5x9`) + wide white missing-tooth grin (`hx+6, hy+8, 4x2` `#ffffff` with 1px `#120d1a` gap at `hx+8`).
- **Outfit (`outfit: 'hockey'`):**
  - Red/white/navy striped hockey sweater (`drawBox(tx-1, shY, torW+2, torH, tr0, '#120d1a', '#eb4d5d', tr1)` + white hem stripe `shY+11, h=3` + navy trim `shY+14, h=2` + `5x5` white chest crest).
  - Dark padded breezers/leggings (`#1c202b`), bare taped knuckles (`gloves[0..2]`) after the intro glove-drop beat.
  - **Ice Skates (Critical Visual):** Dark skate boot (`boots[0] = #1b1e29`, `9x5` raised 2 units off ground at `gy-7`) over a bright icy-steel blade runner (`11x2` in `boots[1] = #c8e4ff` + `11x1` `#ffffff` edge) so gliding/sliding reads immediately!
- **Props (Glove-Drop + Stick-Check Shove):**
  - *Dropped Hockey Mitts:* Two `6x5` padded red mitts (`tr0`/`tr1`) tossed onto the canvas during intro beat.
  - *Stick-Check Shove:* Wooden hockey stick (`#c99654`, `#f0cf99` hi, `#7a5224` sh) held diagonally across both hands with a dark taped blade (`#1c1a24`, `9x4`), plus `#c8e4ff` ice-spray lines behind his sliding skates.
- **Ground Shadow:** Standard `16 * s * build`.
