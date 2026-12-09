# NEON REPORT — Sprite Forge (`games/sprite-forge/`)

**Tasking Spec:** [`neon-sprite-forge.md`](./neon-sprite-forge.md)  
**Deliverable Location:** [`games/sprite-forge/`](../games/sprite-forge/)  
**Live Demo URL (once pushed):** https://bparlette.github.io/Hawk2/games/sprite-forge/

---

## Honest Model & Transparency Disclosure

1. **Requested Model (`gemini-nano-banana-3`):**
   - The app (`games/sprite-forge/app.js`) defaults directly to `gemini-nano-banana-3` and sends parallel per-frame requests via `Promise.all` with `response_format: { background: "transparent" }` and `mime_type: "image/png"` when an AI Studio / Gemini API key is configured in **API / Model**.
   - Model ID is user-editable in **API / Model**, and there is **no silent model substitution**.
   - At runtime, the app checks raw pixel alpha bytes across every generated PNG (`alpha < 16` ratio + all 4 corners clear) and reports **Opaque Background Returned** instead of faking transparency with CSS if a model returns an opaque background.

2. **Quota Constraint & Sample Sheet Provenance (Plain Disclosure):**
   - During this build session (`2026-12-09T04:50Z`), the `image-generator` tool backed by `gemini-nano-banana-3` returned **`429 RESOURCE_EXHAUSTED` / `QUOTA_EXHAUSTED`** (quota reset timestamp `2026-12-09T08:34:09Z`).
   - Consequently, the **3 bundled sample sprite sheets** (`local-procedural-fallback`) and **4 non-cliché Example portraits** were generated cleanly via our local high-DPI Canvas/SVG illustration pipeline (`scratch/render_sprite_forge_assets.mjs`), while **Local Preview Mode** in the app also provides offline corner flood-fill cutout + articulated multi-frame pose synthesis for custom photo uploads until an AI Studio key is pasted in **API / Model**.

---

## Features Delivered (`games/sprite-forge/`)

- **Single-screen UI (`index.html`, `styles.css`, `app.js`):** Zero landing page, zero marketing copy, responsive across `390×844` mobile and desktop.
- **Upload & Tucked Examples Drawer:** Drag-and-drop + file-picker upload plus a hidden **Examples** drawer (outside main nav) with 4 non-cliché characters:
  - [`examples/houseplant-mascot.png`](../games/sprite-forge/examples/houseplant-mascot.png)
  - [`examples/roller-flamingo.png`](../games/sprite-forge/examples/roller-flamingo.png)
  - [`examples/grandma-leafblower.png`](../games/sprite-forge/examples/grandma-leafblower.png)
  - [`examples/office-chair-knight.png`](../games/sprite-forge/examples/office-chair-knight.png)
- **View & Action Pickers:** `Platformer`, `Isometric`, `Top-down` × `Jump` (required default), `Idle`, `Walk`, `Run`, `4f` or `6f` parallel generation.
- **Clean Scenery-Free Interactive Test Canvas:** Play/Pause, frame scrubber slider, FPS slider (`2–24`), `Checker` / `Dark` / `Light` / `Magenta` background toggles, tap-canvas-cycles-action (`Jump → Idle → Walk → Run`), floating overlay controls at `z-index: 1100` (drawers `1150`), and `touch-action: none` + double-tap/gesture zoom blocked.
- **Exports:** One-click 4-channel RGBA PNG sprite sheet export (`*-sheet.png`) + matching JSON atlas (`*-atlas.json` with `frames[]` `x/y/w/h`, `pivot`, `frameCount`, `defaultFps`, `view`, `action`, `modelId`, `alphaVerified`, `alphaTransparentRatio`).

---

## Verified Sample Outputs (Source Photo → True 4-ch RGBA Sheet + JSON Atlas)

All 3 sample sheets are **4-frame (`1024×256`, `4 × 256×256`) true 4-channel RGBA PNGs** verified programmatically (`mode='RGBA'`, zero corner pixels opaque, zero top/bottom frame clipping):

| Sample | View & Action | Frames | Verified Transparent Ratio (`alpha == 0`) | Source → Output Files |
| --- | --- | --- | --- | --- |
| **01 Houseplant Mascot** | Platformer · Jump | 4 | **79.5%** (corner max alpha `0`) | [source.png](../games/sprite-forge/samples/01-houseplant-mascot/source.png) → [platformer-jump-sheet.png](../games/sprite-forge/samples/01-houseplant-mascot/platformer-jump-sheet.png) · [atlas.json](../games/sprite-forge/samples/01-houseplant-mascot/platformer-jump-atlas.json) |
| **02 Roller-Skating Flamingo** | Isometric · Jump | 4 | **90.3%** (corner max alpha `0`) | [source.png](../games/sprite-forge/samples/02-roller-flamingo/source.png) → [isometric-jump-sheet.png](../games/sprite-forge/samples/02-roller-flamingo/isometric-jump-sheet.png) · [atlas.json](../games/sprite-forge/samples/02-roller-flamingo/isometric-jump-atlas.json) |
| **03 Grandma w/ Leaf Blower** | Top-down · Jump | 4 | **75.8%** (corner max alpha `0`) | [source.png](../games/sprite-forge/samples/03-grandma-leafblower/source.png) → [topdown-jump-sheet.png](../games/sprite-forge/samples/03-grandma-leafblower/topdown-jump-sheet.png) · [atlas.json](../games/sprite-forge/samples/03-grandma-leafblower/topdown-jump-atlas.json) |

Headless Chrome verification (`390×844` mobile & `1280×800` desktop): `ERRORS: 0`, `FAILED_URLS: 0`, `z-index` checks passed (`1100` HUD / `1150` drawers), live action cycling & PNG/JSON export tested cleanly.
