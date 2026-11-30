# SPACE ELEVATOR — ride the tether (Opus · Vertical Slate #16)

Live: https://bparlette.github.io/Hawk2/games/vertical-space-elevator/

## How it plays
- **Altitude bands:** each tier is a band from the Ground Port (0 km) up to the **GEO Station** (35,786 km). Decks fade from blue atmosphere with Earth's curve into star-filled black. A glowing tether ribbon and cable run through the whole tower.
- **Satellites:** the bumpers are satellites with gold bodies, solar panels and dishes, slowly orbiting their stations. Each hit charges a **power cell**, up to 3.
- **Debris lanes:** two lanes per band carry tumbling debris across the field. A hit knocks you and dents the hull 25. A hull breach costs a pod (life).
- **Docking rings (signature mechanism):**
  - Every gate is a huge spinning docking ring with an alignment notch and ring lights. It spins faster each band.
  - Ride the tether (centre aisle) with 3 cells while the notch is **ALIGNED** (green): **DOCKED**, and the climber lifts to the next band.
  - Misaligned or under-powered: **DOCKING ABORT**, and you're thrown back down.
- **Summit:** dock at the station (rotating wheel, solar arrays) for the **EARTHRISE**. The planet rises up through the summit deck with a push-in camera and multiball.

## What was reused
- **`../vertical-engine`:** physics (the orbiting satellites are moving engine bumpers), aisle as the tether climber, cinematic camera with push-in, audio, pooled FX.
- **Added for this game:**
  - space decks and lighting (new engine `lights`, `deckLight` and `sunbeams` hooks);
  - satellites and docking rings;
  - pooled instanced debris;
  - the tether cable, the station and the Earth.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Satellites:** cells charged by satellite hits.
- **Docking:** misaligned → abort; aligned with 3 cells → dock, band 1 → 2.
- **Debris:** hit takes hull 100 → 75.
- **Bot, 60 s:** reached band 2.
- **Summit:** station dock → Earthrise, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{band_wide,dock_aligned_lift,station_earthrise}.jpg`
