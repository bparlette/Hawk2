# THE DOWN SLATE — the same engine, scrolling DOWN (Cherie, Nov 29 2026)

Repo: https://github.com/bparlette/Hawk2 — branch: main.
Engine: the Abyssal Citadel Pinball build (games/abyssal-citadel-pinball/ baseline), run in reverse. Same standing rules as the Vertical Slate (tasking/VERTICAL-SLATE.md): reuse code/ideas from all AIs' pinball work, detail as dressing, ornate rails, cinematic camera, no IP, phone-first, zero-error play proof, DONE lines with show-your-work.

## How DOWN differs from UP (design rules)
- Gravity is your ENGINE, not your enemy. The skill is BRAKING and LINE CHOICE: flippers act as brakes/gates you time to control descent speed; a clean run is fast, a greedy run crashes.
- The camera looks DOWN the slope/shaft — the next tier is always visible below, so the player plans.
- Gates sit BELOW: break/ pass them to drop to the next level. Falls are progress, not failure — failure is arriving too hot (crash = reset to the tier's start ledge).
- Cinematic camera: the money shot is the DROP — slow-mo over-the-shoulder as you go over the edge, then the plunge.
- Speed is score: a descent timer + a style meter (near-misses, clean gates) replace the climb counter.

## The ten
1. **SLALOM** — a skier bombing down a mountain at dusk; gates = slalom poles you must pass between; trees/rocks as side dressing; tiers = course sections; finish = the village lights below.
2. **MINE CART** — a cart plunging down a mine shaft on switching tracks; gates = support-beam barriers; tiers = shaft levels; bottom = the treasure vault; lantern light pools in the dark.
3. **TRENCH DIVE** — a submersible descending through ocean light zones (sunlight → twilight → midnight → the trench); pressure gauge rises; anglerfish in the dark tiers; bottom = the hydrothermal vent garden.
4. **LOG FLUME** — ride a log down a giant flume; tiers = slide sections ending in splash pools that reset your speed; the final drop is the tall one, slow-mo over the edge.
5. **DUNGEON DESCENT** — the classic, inverted from Dragon's Hoard: descend 10 floors INTO the dungeon; gates = portcullises; the dragon is at the BOTTOM, asleep on the hoard — arrive quietly (slow) or wake it.
6. **LUGE** — an icy luge track at night under floodlights; banked turns as curved rails; gates = timing checkpoints; tiers = track sectors; finish = the Olympic-style runout. Pure speed.
7. **SKYDIVE RINGS** — a skydiver falling through cloud layers; steer through gold rings on the way down (the homage ring, in the sky); tiers = altitude bands; bottom = the target landing circle — accuracy is the score.
8. **DRILL TO THE CORE** — a drill-pod descending through earth layers (topsoil → crust → mantle → core); wall gems to collect on the way past; heat gauge = your stall timer (keep moving or overheat); bottom = the core crystal chamber.
9. **AVALANCHE** — outrun it DOWNWARD: the avalanche pours from the top and chases you down a mountain village slope (the volcano mechanic, inverted and frozen); gates = bridge/door gaps; bottom = the valley safe zone.
10. **BARREL FALLS** — over a series of waterfalls in a barrel; each tier ends in a plunge over a falls into the pool below (the DROP shot, again and again, bigger each time); bottom = the calm lake at dawn.

## Scope per game (v1)
Engine inversion + genre scoring + ONE signature mechanism done properly + the bottom moment. Own folder games/down-<slug>/, live at https://bparlette.github.io/Hawk2/games/down-<slug>/.
