# Arena Backdrop Extra — MIDNIGHT BIG-TOP (`carnival`)

- **Visual Reference Sheet:** [`arena-carnival-sheet.png`](./arena-carnival-sheet.png) (1280×752, 8× crisp 16-bit scale)
- **Status:** Optional 5th stage for Otto Brandt (`arena: 'carnival'`). If Opus keeps 4 arenas, Otto falls back cleanly to `harbor`.

## Paste-Ready `ARENAS.carnival` Block

```js
carnival: {
  skyTop: '#140914', skyBot: '#29101c',
  wall: '#3d1120', beam: '#2a1e24',
  accent1: '#ffd54a', accent2: '#ff4757',
  matMain: '#6e553b', matDark: '#57422d', matBorder: '#3d2d1e',
  apron: '#2b121a', apronTrim: '#f5c542',
  ropeColors: ['#b81d2e', '#f2e8cf', '#f5c542'],
  spotlight: 'rgba(255, 224, 130, 0.10)',
  bannerText: 'MIDNIGHT BIG-TOP',
  // Crowd personality: carnival onlookers love spectacle — huge pops on slams & flexes
  crowdBias: -16, crowdSwing: 1.25, crowdKd: 1.5
}
```

## Procedural Layered Backdrop Elements (60fps, Zero Allocations)

1. **Striped Big-Top Tent Walls (`camX * 0.15`):** Alternating vertical panels (`16`-unit wide columns) in `#3d1120` (deep crimson) and `#2a1e24` (muted night-cream) across the back wall, capped by a scalloped circus valance along the top edge (`#731426` / `#c9b595` with a 2px `#f5c542` gold trim line).
2. **Draped Festoon String Lights (`camX * 0.28`):** Three catenary cord arcs (`#2b1c14`) across the upper tent with `3×3` warm `#ffd54a` bulbs (`1×1` `#ffffff` core) spaced every 10 units; gently twinkle alternating bulbs every `0.5s`.
3. **"TEST YOUR STRENGTH" High-Striker Bell Tower (`camX * 0.22`, center-back):**
   - Dark wood tower (`12×42`, `#2b1c14` / `#4f3526`), cream gauge face (`6×34`, `#f2e8cf`) with 6 crimson strength bars (`4×2`, `#b81d2e`), topped by a gleaming brass bell (`10×5`, `#f5c542` / `#fff2a6`) over a crimson striker base (`20×5`).
   - **Bonus Juice Hook:** On any **THE PRESS** slam or knockdown, shoot a 2px `#ffd54a` puck up the gauge to ring the brass bell with a brief white flash!
