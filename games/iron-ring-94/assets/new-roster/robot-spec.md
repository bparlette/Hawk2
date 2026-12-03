# Fighter Art Spec — UNIT-94 PISTON ("STEEL JAW")

- **Design Sheet:** [`robot-design.png`](./robot-design.png) (8× crisp 16-bit scale, true side profile facing right, idle + signature poses + palette swatches)
- **Fighter ID:** `robot` | **Outfit Branch:** `robot` | **Hair Style:** `robot_visor` | **Prop:** `telescoping_arms`

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  "id": "robot",
  "name": "UNIT-94 PISTON",
  "nick": "\"STEEL JAW\"",
  "weight": "410 LBS",
  "record": "99-0 (99 KO)",
  "venue": "TOKYO NEON DOME",
  "arena": "tokyo",
  "stats": {
    "spd": 6,
    "pwr": 10,
    "chin": 10
  },
  "height": 1.08,
  "build": 1.14,
  "outfit": "robot",
  "prop": "telescoping_arms",
  "skin": [
    "#c8d4e6",
    "#8391a8",
    "#444e61"
  ],
  "hair": "#29e3f0",
  "hairStyle": "robot_visor",
  "headband": null,
  "trunks": [
    "#2d3340",
    "#181c24",
    "#ffd54a"
  ],
  "gloves": [
    "#e63946",
    "#8c1a24",
    "#ff9aa2"
  ],
  "boots": [
    "#3c4557",
    "#29e3f0"
  ],
  "superName": "PISTON OVERDRIVE"
}
```

## Procedural Draw & Animation Notes (`drawFighter`)

- **Silhouette & Proportions:** Full-metal automaton on the EXACT same 44×16 human rig (`height: 1.08, build: 1.14`), using steel greys in `skin[0..2]`.
- **New `hairStyle: 'robot_visor'`:** Top steel antenna (`hx+3, hy-6, 2x5`, `#444e61`) with blinking red beacon (`hx+2, hy-8, 4x2`, `#ff3b5c`), boxy steel head (`12x12` in `skin[0..2]`), dark visor recess (`hx+3, hy+3, 8x4`, `#0d1b2a`) containing a glowing cyan LED bar (`hair = #29e3f0`, `6x2` + `2x1` `#ffffff` glint), and steel jaw vent (`hx+5, hy+9, 5x1`).
- **Outfit (`outfit: 'robot'`):**
  - Steel chest chassis (`skin[0..2]`) with horizontal panel seam (`shY+8, 1px` in `sk2`) and glowing cyan chest power core (`6x5` `#0d1b2a` frame, `4x3` `#29e3f0` core).
  - Dark industrial waist chassis (`trunks[0..1]`), heavy red hydraulic piston fists (`gloves[0..2]`, no white cloth tape), and cyan-soled magnetic clamp feet (`boots[0..1]`).
- **Signature Animations:**
  - *Telescoping Arm (Max Range):* When `frontHand.x > 20 * Wmod`, draw segmented steel shaft with 4 dark/yellow hazard collars (`3x6` in `tr0` with `tr2 = #ffd54a` stripe) evenly spaced along the extended arm!
  - *Wind-Up Haymaker Telegraph:* Pull rear piston fist far back (`backHand.x = -12 * Wmod`), flash fist bright `#ff3859` with a huge `15x15` `#ffe873` crosshair glint during startup so the player can read and punish.
- **Ground Shadow:** Standard `16 * s * build`.
