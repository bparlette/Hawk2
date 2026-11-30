# BEANSTALK — climb to the giant (Opus · Vertical Slate #12)

Live: https://bparlette.github.io/Hawk2/games/vertical-beanstalk/

## How it plays
- **The sky:** ten cloud layers (Cottage Garden → Starfield Leaves) with sky gradients that darken to starfields higher up, cloud banks, and a painted stalk with leaves.
- **The stalk:** the centre aisle **is** the beanstalk: green treads, leaf runner, pale-green arches.
- **The golden goose (signature mechanism):** a goose flaps back and forth across the top of each layer (faster each layer), laying **golden eggs**. They tumble down the clouds. Catch them with the ball; missed eggs **crack** at the bottom.
- **Canopy:** the egg quota (4 + layer) peels the giant **leaf canopy** gate open, and you climb the stalk to the next layer.
- **Tumbles:** a tumble off a layer above the first costs 2 eggs and a life.
- **Summit:** **THE GIANT'S CASTLE** (stone towers, purple cones). Strike the golden harp for **HARP MULTIBALL** with a synthesised glissando.

## What was reused
- **`../vertical-engine`:** physics, aisle (styled through the new `aisleStyle` engine hook), cinematic ride up the stalk, audio, pooled FX.
- **Added for this game:**
  - sky and cloud decks;
  - the goose with flapping wings;
  - pooled instanced eggs;
  - leaf canopies that fold open;
  - cloud puffs, the castle and the harp;
  - a magic-bean ball skin.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Goose:** 2 eggs laid by 200 frames.
- **Catch:** an egg caught instantly.
- **Bot:** cleared layer 1 (5 eggs) in 59 s.
- **Canopy:** opened, layer 2 → 3 in 34 frames.
- **Summit:** castle harp multiball, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{goose_laying,canopy_open_climb,castle_harp}.jpg`
