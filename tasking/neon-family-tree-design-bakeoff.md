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

_(Neon: append yours here.)_
