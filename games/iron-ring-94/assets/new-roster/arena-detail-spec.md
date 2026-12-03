# Iron Ring '94 — Arena, Ring Detail & Crowd Art Spec

- **Visual Reference Sheet:** [`arena-detail-sheet.png`](./arena-detail-sheet.png) (1280×920, 8× crisp 16-bit legibility)
- **Constraint:** Procedural Canvas 2D only (no external images, zero per-frame allocations in hot draw paths, 60fps mobile target). Fighters must pop **more** clearly against the background, never less — keep all background layers lower contrast/saturation than fighter palettes.

---

## 1. Ring Detail Pass

All coordinates sit on the existing `project(x, z, y, camX)` ring trapezoid (`bl, br, fl, fr`).

### A. Rope Sag & Metal Turnbuckles
- **Natural Gravity Sag (Back & Front Ropes):** Replace flat horizontal `lineTo` on the 3 back ropes (`ropeHeights = [14, 26, 38]`) with a subtle `quadraticCurveTo(midX, midY + sag, br.sx, br.groundY - h)` where `sag = 2.0 + i * 0.4` (and amplifies by `±1.5` on knockdown mat bounce!). Keep 4px `#110d1a` outer stroke + 2px `a.ropeColors[i]` inner stroke.
- **Turnbuckle Tensioners:** At each of the 3 rope anchor points on both back and front posts, draw a `4×2` steel bracket (`#b8c4e0` top, `#6b738c` bottom, `#120d1a` 1px outline) bridging the cushion pad to the rope end.

### B. Corner Posts with Padded Cushions
- Upgrade `drawCornerPost(x, groundY, padColor, h, scale)`:
  - Brushed steel post cap (`pw × 4` at top, `#b8c4e0` highlight + `#6b738c` mid + `#3a4052` shadow).
  - Contoured cushion pad (`#d92b3a` left red corner, `#2b6ee6` right blue corner) with 2px left specular highlight (`rgba(255,255,255,0.38)`), 2px right shadow (`rgba(0,0,0,0.35)`), and 3 horizontal strap ties (`#120d1a`, 1px tall) aligning with the 3 rope heights.

### C. Canvas Texture & Center Emblem
- **Woven Mat Grain:** Add 3–4 alternating horizontal depth bands across `matMain` / `matDark` (`rgba(0,0,0,0.06)` and `rgba(255,255,255,0.04)`) plus subtle corner scuff patches near `RING_LEFT + 32` and `RING_RIGHT - 32` so the ring reads as lived-in canvas without competing with fighter boots.
- **Center Ring Emblem:** Layer a crisp 3-ring 2.5D oval at `project(RING_CENTER, 50, 0, camX)`:
  - Outer oval `56×18` in `rgba(255,255,255,0.24)` (2px)
  - Mid accent oval `46×14` in `a.accent1` (`globalAlpha = 0.34`)
  - Inner accent ring `32×9` in `a.accent2` (`globalAlpha = 0.22`) with a centered `"94"` pixel monogram (`rgba(255,255,255,0.22)`).

### D. Apron Trim & Skirt Lettering
- Draw the front ring apron drop (`fl.groundY` to `fl.groundY + 18`) in `a.apron` with:
  - A 2px bright top piping trim in `a.apronTrim`.
  - A 1px shadow lip (`rgba(0,0,0,0.45)`) directly below the trim.
  - Repeating spaced pixel-block banner lettering (`IRON RING '94` or `a.bannerText`) in `#eef2ff` at `globalAlpha = 0.38`, centered along the skirt and scrolling with `camX`!

---

## 2. Crowd Life — 8 Distinct Fan Silhouettes + 2 Reaction Poses

Pre-generate a deterministic array of crowd seats across **3 depth rows** (back row darkened 45%, mid row darkened 25%, front ringside row full arena tint) at bout init — zero per-frame object allocations!

### 8 Fan Designs (16-bit 8×14 unit silhouettes, `#120d1a` 1px outline)
| # | Type | Head / Accessory | Hair / Hat Hex | Skin Hex | Shirt Hex |
|---|------|------------------|----------------|----------|-----------|
| 1 | **Cap Fan** | Forward baseball cap (`7×2` + `3×1` brim) | `#e62e3d` | `#f0c29f` | `#243a73` |
| 2 | **Afro Fan** | Tall rounded `8×5` afro | `#1d1826` | `#9e6342` | `#e8902e` |
| 3 | **Beanie Fan** | Knit cyan cuff beanie (`6×3`) | `#29e3f0` | `#f5cfb0` | `#382859` |
| 4 | **Photographer** | Short hair + flashbulb camera | `#4a3220` | `#dea178` | `#2d6e4e` |
| 5 | **Sign Holder** | Blonde hair + yellow cheering sign | `#d9a648` | `#f7ccb0` | `#b82850` |
| 6 | **Ringside Suit** | Slick dark hair + dark jacket/collar | `#221d2b` | `#d8a682` | `#1c2233` |
| 7 | **Punk Mohawk** | Neon-pink vertical `2×4` mohawk | `#ff3d81` | `#e4ab84` | `#2e2e36` |
| 8 | **Grandma / Bun** | Silver hair + `4×2` top bun | `#c8cfde` | `#f5cfb8` | `#7a3be0` |

### 2 Reaction Poses Wired to Crowd Momentum (`crowdBias` / Knockdowns)
1. **Neutral Pose:** Gentle idle bob (`Math.sin(t * 2.5 + seat.phase) * 0.8`), shoulders settled, hands down.
2. **Knockdown / Big-Hit Pop Pose:** Triggered when `crowdMomentum` spikes or a knockdown occurs (frequency/amplitude scaled by `a.crowdSwing` and `a.crowdKd`):
   - Seat bounces `-3` to `-5` units vertically!
   - **Raised Cheering Arms:** Two `2×7` arms extend upward beside the head (`fx - 2` and `fx + 8`).
   - **Camera Flashbulbs (Type 4):** Burst a crisp `#ffffff` `4×4` core + `#fff5b8` `8×1` / `1×8` cross-glint for `120ms` (2–4 simultaneous flashes on knockdown!).
   - **Hoisted Sign (Type 5):** Raises a `10×5` `#ffd54a` placard with a `6×1` `#120d1a` text bar above head height.

---

## 3. Layered Background Depth Per Arena Theme (`ARENAS`)

All 4 arenas keep their exact existing `ARENAS` palette keys (`skyTop, skyBot, wall, beam, accent1, accent2, spotlight`) and add 3 cheap parallax backdrop bands (`camX * 0.15`, `0.30`, `0.50`):

1. **`metro` (`METRO BOXING CLUB`)**
   - **Accents:** `accent1: #ff3d81`, `accent2: #29e3f0` | **Wall/Beam:** `#20183a` / `#322659`
   - **Elements:** Overhead steel ceiling rafters (`beam`), horizontal glowing dual neon tubes (`accent1` + `accent2` with 6px low-alpha bloom), hanging cloth gym championship pennants along the back wall, subtle cyan overhead spotlight cones (`rgba(130,235,255,0.08)`).
2. **`harbor` (`DOCKSIDE HEAVYWEIGHTS`)**
   - **Accents:** `accent1: #ff9633`, `accent2: #f5d24c` | **Wall/Beam:** `#2b201b` / `#47332a`
   - **Elements:** Riveted dark-iron warehouse girders (`beam`), hanging industrial caged work-lamps casting warm amber haze pools (`rgba(255,210,120,0.09)`), distant corrugated shutter ribs & harbor fog band across upper wall.
3. **`tokyo` (`TOKYO NEON CHAMPIONSHIP`)**
   - **Accents:** `accent1: #c63dff`, `accent2: #33f0ff` | **Wall/Beam:** `#19133d` / `#342475`
   - **Elements:** Curved dome truss ribs (`beam`), tall vertical neon sign pillars on left/right flanks with abstract pixel katakana blocks (`accent1` / `accent2`), diagonal violet-cyan searchlight beams (`rgba(200,120,255,0.09)`).
4. **`vegas` (`WORLD TITLE MAIN EVENT`)**
   - **Accents:** `accent1: #ffd447`, `accent2: #ff334b` | **Wall/Beam:** `#290e1c` / `#521e36`
   - **Elements:** Ornate crimson velvet wall drapery strips (`beam`), chasing gold marquee bulb border (`#ffd447` alternating bright/dim every 0.35s), overhead grand chandelier/truss lighting rig pouring golden main-event spotlights (`rgba(255,226,130,0.11)`) onto center ring.
