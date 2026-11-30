# DRAGON'S HOARD ESCAPE — climb out before it wakes (Opus · Vertical Slate #18)

Live: https://bparlette.github.io/Hawk2/games/vertical-dragon/

## How it plays
- **The dungeon:** you stole the hoard. Climb nine dungeon levels (The Dragon's Lair → Gatehouse) to **DAYLIGHT**. The decks are flagstones with scorch marks and scattered coins, with lava glowing up from below.
- **Loot:** bumpers are treasure chests whose lids pop when struck; targets, drop banks, scoops, spinners, ramps and rollovers also pay gold. Each level's quota (900 + 300·level) lifts its iron **portcullis**, and the centre aisle becomes the **escape stair**.
- **The waking dragon (signature mechanism):**
  - **Fire line:** a flame line with a crest of fire rises from below, with the dragon's horned head glaring up out of it.
  - **Greed:** every coin you grab raises its **WRATH**, so the fire climbs faster.
  - **Fire jets:** the floor of a lane glows as a 1.2 s telegraph, then a pillar of flame erupts for 0.8 s. Get caught and you're **SCORCHED**: up to 150 gold lost and you're blasted aside.
  - **Burns:** if the risen fire line reaches you, you're **BURNED**: a life and 300 gold lost.
- **Summit:** **DAYLIGHT**. Out into the sun with the hoard: gold confetti and multiball.

## What was reused
- **`../vertical-engine`:** physics (the chests are engine bumpers), aisle as the escape stair, cinematic camera, audio, pooled FX.
- **Added for this game:**
  - dungeon decks and warm firelight;
  - chests, portcullises and torches;
  - the fire line with an instanced flame crest, and the dragon head;
  - the jet telegraph and pillar;
  - the gold ball.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Fire jet:** telegraphed for 70 frames, then scorched for −150.
- **Bot, 60 s:** escaped level 1 and was still alive (1206 gold, wrath 41, 5 of 8 jets dodged).
- **Portcullis:** stair ride, level 1 → 2.
- **Fire line:** a risen line burns a life.
- **Summit:** Daylight, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{lair_wide,fire_jet,portcullis_escape,daylight}.jpg`
