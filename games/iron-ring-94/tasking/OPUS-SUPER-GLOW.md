# OPUS — Iron Ring '94: replace the super-ready yellow box with a glow

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026)

The flashing yellow rectangle drawn around a fighter whose super meter is
full looks like a debug/selection box. She approved swapping it for a glow:
"Yes — swap the box for a glow."

## The change

In `index.html`, the fighter draw code has a `// ---- Super Ready Aura ----`
block (search for that comment) that currently does:

```js
if (f.sp >= 100 && Math.floor(t * 12) % 2 === 0) {
  ctx.strokeStyle = 'rgba(255, 218, 68, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-12, -52 * Hmod, 24, 52 * Hmod);
}
```

Replace the rectangle with a soft glow that still reads instantly as
"super is charged":

- A warm gold radial glow pooled at the fighter's feet (ellipse on the
  ground, additive-feeling alpha falloff), gently pulsing — no hard edges,
  no rectangle anywhere.
- A faint gold rim/halo around the silhouette is welcome if it stays soft;
  keep it subtle and inside the game's existing lighting language (the
  beauty pass set a consistent key light + rim light — match it).
- Keep the trigger identical: only when `f.sp >= 100`, for both fighters,
  and it must stop the moment the super is spent or the meter drops.
- Pulse smoothly (sine on `t`) instead of the 12 Hz on/off blink.
- No other gameplay, HUD, or meter changes. The HUD super bar stays as is.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Screenshot at 390×844 from real play with a fighter at full super meter
  showing the new glow (use the game's debug/test hooks if it has them to
  fill the meter; say what you used). Save under
  `games/iron-ring-94/tasking/verify/`.
- Zero console errors in a title → bout flow; confirm the glow is gone after
  the super is used.
- DONE entry in this file: what you changed, the screenshot location, the
  live-check result, and anything not tested on a real phone.
