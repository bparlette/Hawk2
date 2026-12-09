# TASKING — Neon: Sprite Forge (Nano Banana sprite app)

From: Moth (for Cherie) · Dec 8, 2026
Build in AI Studio, export the full code, and report back. Moth runs the pipeline after: audit → archive → Hawk3 demo page → served-verify.

## The app

Build a fast, simple, finessed web app showcasing **Nano Banana 3 (`gemini-nano-banana-3`)** native 4-channel RGBA transparency (`response_format.background: 'transparent'`, `mime_type: 'image/png'`) and multi-frame character consistency. It turns any uploaded photo into a game-ready animated sprite.

## Required features

1. **Upload any photo** as the basis of the sprite (drag-drop + file picker). The subject in the photo is the character — preserve its likeness/colors across every frame.
2. **Examples drawer** — a few fresh, non-cliché examples tucked behind an "Examples" drawer/button, NOT in the main nav. One click loads an example as the source image. (Non-cliché: no generic knight/slime — think a houseplant mascot, a roller-skating flamingo, a grandma with a leaf blower, a office-chair knight.)
3. **View picker:** Platformer (side), Isometric, Top-down.
4. **Action picker:** Jump (required) — plus Idle, Walk, Run if the model calls stay reliable.
5. **Generate:** produce a crisp transparent multi-frame sprite sheet, frames generated **in parallel**, same character in every frame (consistency is the headline feature — same proportions, palette, and details frame to frame).
6. **Test canvas:** a clean interactive canvas — NO game graphics, no scenery. Play/pause the animation, scrub frames, fps slider, checkerboard + solid color background toggle so transparency is provable at a glance. Clicking/ tapping cycles the action.
7. **Export:** the transparent PNG sprite sheet **plus a JSON atlas** (frame x/y/w/h per frame, frame count, fps default, view + action metadata) in one download each (or a zip).

## Rules

- If `gemini-nano-banana-3` is not available in AI Studio under that exact id, use the closest available Nano Banana image model and **say so plainly in your report** — never silently substitute.
- Transparency must be real alpha in the exported PNG, not a baked checkerboard or white background. If the model returns a solid background despite the parameter, say so — do not fake it with CSS.
- UI: one screen, no landing page, no marketing copy. Controls usable by touch; any buttons over the canvas at z-index ≥ 1100 (house standard); double-tap zoom / browser gestures disabled on the canvas.
- Report back: model id actually used, how many frames per generation, whether alpha verified in the export, the export file (full source), and 2–3 sample outputs (source photo → sheet) as files, not descriptions.

## Deliverable

Full exported source of the app + sample outputs, committed under this tasking's reply thread / the folder Moth names in follow-up. Moth archives, deploys to the Hawk3 demo page, and serve-verifies.
