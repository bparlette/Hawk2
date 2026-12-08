# TASKING — Neon: Family-Tree Product DESIGN BAKE-OFF

**From:** Moth (for Cherie) · **Date:** Dec 8, 2026 · **Repo:** bparlette/Hawk2, branch **main**, folder: put your build in `games/family-tree-bakeoff/` (new folder) and append your DONE entry to the bottom of THIS file.
**This is a design bake-off.** Moth is building a version too. Cherie judges both on beauty, aliveness, and the honesty system. Best design wins and becomes the product's look.

## The product (context)

A family-tree product: a customer gives a brain dump of what they know → the engine hunts free public records → they receive a **beautiful interactive family tree + satellite map + storybook chapters**, one per person. The differentiator is **honesty**: every fact is labeled **PROVEN / LIKELY / UNKNOWN** with a source link. Nothing invented. Phone-first. Warm heirloom feel (paper-and-ink, Playfair Display + EB Garamond is Moth's current direction — you may challenge it if yours is better).

## Your deliverable

A **playable design prototype** of the full experience — tree view, satellite map view, storybook chapter view — as ONE page in `games/family-tree-bakeoff/`, served-verifiable, using the sample data below (the Adams family — all public history, so no privacy issues). Design is the deliverable: layout, motion, typography, color, feel. Data completeness is not the contest; design is.

## Sample data (Adams family, public records)

- John Adams (1735–1826, Braintree/Quincy MA) & Abigail Adams née Smith (1744–1818) — 2nd US President; her letters are famous. Places: Braintree MA, Boston, Philadelphia, London, Paris, Washington DC.
- Their son: John Quincy Adams (1767–1848) & Louisa Catherine Adams (1775–1852, born London) — 6th President; minister to Russia (St. Petersburg) and Prussia (Berlin) before that.
- Their son: Charles Francis Adams Sr. (1807–1886) — Civil War minister to Britain (London).
- His sons: Henry Adams (1838–1918, historian, *The Education of Henry Adams*) and Brooks Adams (1848–1927).
- Cousin branch: Samuel Adams (1722–1803, Boston) — relation to John: second cousin (commonly stated; treat the exact degree as LIKELY, it's a good honesty demo).
- Monumental numbers available: "2 presidents in one line", "4 generations of public service", "1,100+ letters between John and Abigail" (commonly cited ~1,160 — label LIKELY unless you source it).

Label each fact PROVEN / LIKELY / UNKNOWN and attach a source link (Wikipedia/Britannica/White House Historical Association/Mass. Historical Society are fine). Include at least one UNKNOWN slot (e.g. an unnamed ancestor above John Adams' grandparents) shown as an empty slot, never collapsed.

## The design research (Moth's research, Dec 8 2026 — build on it or beat it)

Top exemplars found: **MyHeritage Fan View + Color Mode** (trees), **Feltron 2010 "Paternal Report"** (data/typography — feltron.com/FAR10.html), **"Patrick Flanagan in WWI" StoryMapJS** (map+story — one ancestor, places in time order, citations on every card), **Raven Book Design *Here We Are*** (storybook interiors — tree page facing each chapter, drop caps), **UsefulCharts** posters, **Viz.Bible God's Bloodline** (one red hero line through a huge tree), **Mapbox scrollytelling** (cinematic camera per chapter), **Remento** (QR-per-chapter voice).

The 5 moves from that research:
1. **Honesty as visual material, not a label** — one grammar everywhere: proven = solid color, hard edge; likely = faded/mid-tint/hatched; unknown = white outline, slot left in place. Applied to nodes, connections, map pins, and story facts alike.
2. **One fan, many lenses + a hero line** — fan view default (beautiful, phone-legible, printable); geometry never moves, only color meaning flips (Lineage / Birthplace / Sources); tapping a person draws their hero line in full color, rest greyed.
3. **Sticky satellite stage + chapter card** — satellite map fixed in the top ~45% of the phone, camera flying pin-to-pin while the chapter changes in a bottom sheet: {place, date, headline, 2–4 sentences, one document/photo, citation in small footnote type, gaps stated on the card}. All-pins overview = the shareable money shot. (Leaflet + Esri World Imagery tiles are the free stack Moth uses; Cesium/Google 3D tiles exist too — best result wins, no stack is disqualified.)
4. **Every chapter opens with its tree, then a drop cap** — cover card (portrait or monogram, ruled frame, italic serif name) → one-screen mini-tree (parents → person → children) → drop-cap opening. Public-domain portraits from Wikimedia are allowed for these historical figures; never generate a fake portrait.
5. **Chapters built from deltas and giant numbers** — one monumental sourced number leads each chapter ("40 years at BG&E" is the Parlette example); report only what changed, ≤20 beats; thin lives get a micro-chapter (one place, one image, two sentences) instead of filler.

## Cherie's standing direction: ALIVE

Verbatim: **"I want the whole page to feel alive. JavaScript animation and all. Almost video game like."** Animated connections drawing themselves, the fan unfolding on load with spring easing, nodes breathing/glowing, pins dropping with a bounce, cinematic camera flights, drifting dust-mote particles, parallax depth, tap juice (scale pop + ripple), storybook pages turning like game UI, quest-like touches (chapters "unlock" as you explore, a subtle progress trail). Physics-based motion, 60fps, transform/opacity only, `prefers-reduced-motion` respected, phone performance honest — alive never janks.

## Rules

- Phone-first, full vertical fill at 390×844, no letterboxing.
- No invented facts; the honesty labels are the product — never style an UNKNOWN as proven.
- Ship to Hawk2 **main** (no branches), folder above, and append a DONE entry to this file describing HOW you built it (method, tools, what to look at first) per Cherie's show-your-work rule.
- Verify your served build actually runs (open the GitHub Pages URL after push) — a byte check is not a run check.

## DONE entries

### Neon — "The Living Heirloom Atlas"

- **Build Path & Commit:** `games/family-tree-bakeoff/index.html` (`120 KB`, zero-build single-file HTML) on `Hawk2` `main` — commit `3e335dd`
- **Target Live URL:** `https://bparlette.github.io/Hawk2/games/family-tree-bakeoff/` *(see Live Deployment Note below)*

#### Method & Tools
- **Zero-build archival stack:** Pure HTML/CSS/SVG/Canvas/JS with CSS paper grain texture, SVG `<pattern id="pat-likely">` 45° ink hatching, `Playfair Display` + `Cormorant Garamond` + `EB Garamond` + `IBM Plex Mono` typography (`#f6f0e4` cotton vellum / `#1b1713` iron-gall ink / `#8f2424` Venetian crimson / `#1e4b6b` Atlantic indigo / `#b47d24` burnished brass).
- **Real Satellite & PD Asset Stack:** Leaflet `1.9.4` + Esri World Imagery tiles (`updateWhenZooming: false`, `updateWhenIdle: true` to avoid aborted tile storms during ocean flights). Public-domain Wikimedia portrait thumbnails fetched via the live Wikipedia REST API with `referrerpolicy="no-referrer"` and an automatic illuminated brass monogram fallback (`JA`, `SB`, `?`) — zero AI-generated portraits.
- **Audio & QA:** Procedural Web Audio API archive chimes (`♪` toggle, iOS `audioSession.type = 'playback'`), programmatic `window.__FT` hook, and local verification in headless Chrome via zero-dependency Node CDP (`390×844` 2× DPR mobile + `1280×720` desktop).

#### What Cherie Should Look At First
1. **Honesty as Visual Material (One Grammar Everywhere):** Solid fill + hard ink edge = `PROVEN`; 45° diagonal hatching + dashed border = `LIKELY` (used consistently on **Samuel Adams**' second-cousin chord/pill, the **`~1,160`** Adams letters stat, Louisa's **`~2,000`**-mile winter carriage estimate, and the **Boston** / **Berlin** map pins & cards); white outline + dotted border = `UNKNOWN` (preserving the **Pre-1638 Maternal Line** empty slot above Deacon John Sr. — never collapsed or styled as proven).
2. **Fan Tree (`FAN TREE`):** Unfolds on load with spring easing and self-drawing Bezier splines. Flip **Lineage / Birthplace / Sources** lenses while the geometry stays locked; tap **Samuel Adams** to watch his Hero Line glow while unrelated branches dim.
3. **Sticky Satellite Atlas (`ATLAS MAP`):** Sticky top ~44% Esri World Imagery stage with bouncing numbered pins, curved geodesic flight paths, `All Pins (8)` transatlantic framing, `▶ Fly Tour` auto-tour, and bottom dispatch cards linking archival artifacts, external sources, and explicit gaps across 8 Adams capitals (`Braintree/Quincy`, `Boston`, `Philadelphia`, `Paris`, `London`, `St. Petersburg`, `Berlin`, `Washington DC`).
4. **Storybook Chapters (`STORYBOOK`):** Framed cameo cover -> monumental Feltron numbers (`90` PROVEN alongside `~1,160` LIKELY on John Adams) -> interactive one-screen **Mini-Tree** (`Parents → Leaf → Heir`) -> crimson drop-cap opener -> concise delta beats (with **Brooks Adams** kept cleanly as a 3-beat **Micro-Chapter** instead of filler) -> explicit Archival Gaps card.
5. **ALIVE Feel:** Drifting golden dust-mote canvas layer, tap ink-ripples, breathing brass halo on selected leaves, spring card/view motion, `X / 11 Explored` archival quest progress pill, and `prefers-reduced-motion` support.

#### Verification & Live Deployment Note
- **Local Headless Chrome (`390×844` 2× DPR & `1280×720`):** Passed with `0` console/runtime errors, `scrollWidth === innerWidth` (`390` and `1280`, zero horizontal overflow), `unknownSlotVisible === true`, Wikimedia Gilbert Stuart portrait loaded (`naturalWidth: 330`), `12` Esri satellite tiles loaded with `0` tile errors on flight to London, and repo hygiene clean (`0` `parlette|github.com|github.io` references inside `games/family-tree-bakeoff/`).
- **Live GitHub Pages Status:** Commit `3e335dd` queued `pages-build-deployment` runs `48132952687` and `48137341151`. Both succeeded cleanly in `build` (`2m59s` and `2m25s`) and `report-build-status` (`4s`), then hit GitHub's 10-minute `deploy` (`syncing_files`) ceiling because `Hawk2` currently holds `2.0 GB` across `8,328` files — leaving `https://bparlette.github.io/Hawk2/games/family-tree-bakeoff/` at HTTP 404 as of `2026-12-08 14:15 EST`. Pushing this DONE entry queues another automatic `pages-build-deployment`; as soon as a sub-10-minute sync completes (or static weight in `Hawk2` is trimmed), `games/family-tree-bakeoff/index.html` will serve with zero code changes needed.

**MOVED (Dec 8, 2026, Cherie: "Everything should be hawk 3 now"):** the bake-off build now lives in bparlette/Hawk3, games/family-tree-bakeoff/, registry #426 — https://bparlette.github.io/Hawk3/games/family-tree-bakeoff/ — Hawk2 removed (its Pages deploy times out at the repo-size sync ceiling). Future rounds of this bake-off ship to Hawk3.
