# Fighter Art Spec — OTTO BRANDT ("THE LIFTER") — 16th Fighter (Pre-Viktor Gatekeeper)

- **Design Sheet:** [`strongman-design.png`](./strongman-design.png) (2224×928, 8× crisp 16-bit scale, true side profile facing right, 4 panels + 22×22 HUD/select portrait + exact hex palette swatches)
- **Fighter ID:** `strongman` | **Outfit Branch:** `strongman` | **Hair Style:** `bald_handlebar` | **Prop:** `null` (championship belt worn at waist in combat, raised in Win pose)

## Paste-Ready `OPPONENTS` Visual Config

```js
{
  id: 'strongman',
  name: 'OTTO BRANDT',
  nick: '"THE LIFTER"',
  weight: '318 LBS',
  record: '54-1 (47 KO)',
  venue: 'MIDNIGHT BIG-TOP',
  arena: 'carnival', // fallback to 'harbor' if 5th backdrop isn't enabled
  stats: { spd: 4, pwr: 10, chin: 10 },
  height: 1.04,
  build: 1.38,
  outfit: 'strongman',
  prop: null,
  skin: ['#f4c4a4', '#d49772', '#996040'],
  hair: '#241b17',
  hairStyle: 'bald_handlebar',
  headband: null,
  trunks: ['#b81d2e', '#730f1b', '#f2e8cf'],
  gloves: ['#f4c4a4', '#996040', '#f2e8cf'],
  boots: ['#4a2d1b', '#d9b98c'],
  superName: "WORLD'S STRONGEST"
}
```

> **Extra Belt Palette Constants:** leather `#2b1c14` (hi `#4f3526`, sh `#140c08`), round brass buckle `#f5c542` (hi `#fff2a6`, sh `#9e7614`).

---

## Procedural Draw Notes (`drawFighter`)

- **Silhouette & Proportions:** Barrel-chested old-school circus strongman (`height: 1.04, build: 1.38` — widest upper body on the roster, traps up to his ears, short thick legs). Bare arms drawn extra thick (`6.2 * Wmod * 0.85` front, `5.8 * Wmod * 0.85` back — literally as thick as other fighters' legs).
- **New `hairStyle: 'bald_handlebar'`:**
  - Shiny bald dome highlight (`hx + 2, hy + 1, 4×1` in `#fff2e6`) + dark side-hair fringe (`hx - 1, hy + 2, 3×5` in `hair = #241b17`).
  - Great curled handlebar mustache (`hx + 4, hy + 8, 8×2` in `hair`, rear drop `hx + 3, hy + 9, 2×2`, front upturn curl `hx + 10, hy + 7, 2×2`).
- **New `outfit: 'strongman'`:**
  - **Traps:** Draw thick trapezius block behind neck (`tx + 2, shY - 4, torW - 4, 5` in `skin[1]`, hi `skin[0]`, sh `skin[2]`).
  - **Striped Singlet:** Barrel torso (`torW = 16 * Wmod`, `torH = 19 * Hmod`) + shorts (`trW = 15 * Wmod`, `10 * Hmod`) in deep red (`trunks[0] = #b81d2e`, hi `#d93245`, sh `trunks[1] = #730f1b`) with 2px cream horizontal stripes (`trunks[2] = #f2e8cf`) at `shY + 3, 7, 11, 15` and `hipY + 2, 6`. Leave top-front `5×4` bare shoulder corner in `skin[1]`.
  - **Championship Belt (worn in all poses except `win`):** Wide dark leather band (`hipY - 4`, `trW + 2 × 5`, `#2b1c14`) with big round/chunky brass buckle centered slightly forward (`cx + 1, hipY - 5, 7×7`, `#f5c542`, inner `3×3` glint `#fff2a6`).
  - **Bare Hands + Wrist Wraps:** Render fists in `gloves[0..1]` (`#f4c4a4` / `#996040`, hi `#ffe6d1`) with a 2px cream wrist-wrap cuff (`gloves[2] = #f2e8cf`) instead of boxing glove leather.
  - **Old-Style Lace-Up Boots:** Tall brown leather boots (`9×7` back, `10×7` front, `boots[0] = #4a2d1b`, hi `#754b30`, sh `#29170d`) with a vertical `2×5` tan lace strip (`boots[1] = #d9b98c`).
- **Ground Shadow:** Extra-wide ellipse `shadW = 17 * s * cfg.build`, `shadH = 5.5 * s` in `rgba(8, 6, 18, 0.48)`.

---

## All 5 Required Pose / Frame Sets

1. **Idle & Heavy Walk Cycle (`idle`, `walk`):**
   - *Idle:* Slow heavy breath (`bob = Math.sin(t * 5.0) * 1.1`), fists held heavy at chest/chin (`frontHand = { x: 15, y: -34 * Hmod }`, `backHand = { x: 6, y: -32 * Hmod }`).
   - *Walk:* Deliberate stomping gait (`stride = Math.sin(t * 7.5) * 4.5`, `bob = Math.abs(Math.sin(t * 7.5)) * -1.8`, `lean = 2.0`), thick boots planting firmly with subtle ground shadow pulse.
2. **Melee Kit (`jab`, `cross`, `hook`, `body`, `uppercut`):**
   - `jab` (**CLUBBIN' CHOP**): Downward karate-style heavy palm/edge chop (`startup: frontHand {4, -46*H}` → `active: {24, -30*H}`, `lean = 5`).
   - `cross` (**FOREARM SMASH**): Driving horizontal forearm clothesline (`startup: backHand {-10, -34*H}` → `active: {31, -35*H}`, `lean = 7`).
   - `hook` (**BARBELL SWING**): Huge wide sweeping arc (`startup: frontHand {-12, -32*H}` with `#ffe873` glint → `active: {32, -35*H}` with thick `#ffcf54` arc trail; long vulnerable recovery `lean = 6`).
   - `body` (**BELLY RAM**): Puffs barrel chest/belly forward (`bob = 3, lean = 8`), arms thrown slightly back (`frontHand {-2, -30*H}`, `backHand {-8, -30*H}`), pushing opponent back hard.
   - `uppercut` (**UPPERCUT LIFT**): Deep squat (`bob = 6`) into rising double-strength uppercut (`bob = -4, backHand {22, -53*H}`) that chains into **THE PRESS** at point-blank range.
3. **THE PRESS — Signature Overhead Hold & Slam (`press_grab`, `press_lift`, `press_hold`, `press_slam`):**
   - *Grab (`press_grab`):* Both thick arms reach forward (`frontHand {19, -34*H}`, `backHand {16, -32*H}`).
   - *Lift (`press_lift`):* Arms smoothly interpolate from shoulder height (`-36 * Hmod`) straight up to locked overhead (`-59 * Hmod`).
   - *Hold (`press_hold` — Panel 2 on sheet):* Both arms locked straight vertical (`backHand = {-5, -59 * Hmod}`, `frontHand = {+9, -59 * Hmod}`), legs planted wide (`stride = 4`), slight strain jitter (`±0.6` unit shake as trapped opponent mashes to escape!).
   - **OVERHEAD-HOLD OPPONENT ANCHOR POINT (exact local units from Otto's `(0, 0)` foot origin):**
     - `anchorX = +2 * otto.facing` (world offset from `otto.x`)
     - `anchorY = -62 * otto.cfg.height` (world height above ground `y = +62 * Hmod`, or screen offset `p.sy - 62 * Hmod * s`)
     - `oppRotation = -Math.PI / 2 * otto.facing` (opponent rendered horizontal face-down/struggling across Otto's two locked fists, oscillating `±2px` vertically when mashing!)
   - *Slam (`press_slam` / Super **WORLD'S STRONGEST**):* Otto pitches forward (`lean = +9`, `bob = +5`), driving both fists down toward the canvas (`y = -14 * Hmod`) as the opponent crashes to the mat with camera shake + quake dust ring!
4. **Flex Taunt (`flex` — Panel 3 on sheet):**
   - Double-biceps chest-out pose: upper arms out (`-15, shY+1` and `+16, shY+1`), forearms curled straight up (`-13, shY-12` and `+14, shY-12`), zero guard (wide open to punishes!).
   - Emit 3 pulsing golden `#ffd54a` 5×5 cross-sparks around his biceps/head while super meter charges.
5. **Hurt, Dizzy, Down, Get-Up & Win (`hit`, `dizzy`, `down`, `getup`, `win`):**
   - *Hurt / Dizzy / Down / Get-Up:* Follow standard `drawFighter` kinematics with his barrel torso (`16 * Wmod`) and `#ffe44d` dizzy stars orbiting `hy - 7`.
   - *Win (`win` — Panel 4 on sheet):* Championship belt removed from waist and hoisted high in his rear fist (`cx - 12, shY - 14`, belt draped `14×5` + `6×7` gold buckle) while his front arm hits a single-arm biceps flex!

---

## Portrait Spec (`drawPortrait` — 22×22 Select Grid & HUD)

Paste into `drawPortrait(x, y, cfg, hurt, flip)` inside `index.html`:
- **Shoulders:** Striped singlet (`pxRect(-9, 4, 18, 5, tr[0]); pxRect(-9, 6, 18, 2, tr[2]); pxRect(-6, 3, 12, 2, cfg.skin[1]);`).
- **Head (`hs === 'bald_handlebar'`):** Bald shine (`pxRect(-3, -5, 4, 1, '#fff2e6')`), dark side-hair (`pxRect(-6, -3, 2, 5, cfg.hair)`), standard `eyes()`, and handlebar mustache (`pxRect(-1, 2, 8, 2, cfg.hair); pxRect(-2, 3, 2, 2, cfg.hair); pxRect(6, 1, 2, 2, cfg.hair);`).
